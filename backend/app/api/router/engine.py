
import math
import time
import uuid

from app.core.exceptions import ModelRoutingError
from app.orchestration.langchain_fallback import create_fallback_chain
from app.providers.catalog import get_all_models, get_models_by_provider
from app.providers.pricing import calculate_cost, estimate_cost
from app.schemas.request import RoutingRequest
from app.schemas.response import RoutingResponse


class ModelRouter:

    def estimate_input_tokens(self, prompt: str) -> int:
        """Roughly estimate input tokens using character count."""
        return max(1, math.ceil(len(prompt) / 4))

    def select_model(self, request: RoutingRequest):
        # No budget: preserve preferred-provider behavior.
        if request.max_cost_usd is None:
            provider_name = request.preferred_provider or "gemini"
            models = get_models_by_provider(provider_name)

            if not models:
                raise ModelRoutingError(
                    f"No models available for provider: {provider_name}"
                )

            return provider_name, models[0]

        # Budget provided: compare all configured models.
        estimated_input_tokens = self.estimate_input_tokens(
            request.prompt
        )

        affordable_models = []

        for model in get_all_models():
            estimated_cost = estimate_cost(
                model=model["model_id"],
                input_tokens=estimated_input_tokens,
                output_tokens=request.max_output_tokens
            )

            if estimated_cost is None:
                continue

            if estimated_cost["estimated_cost_usd"] <= request.max_cost_usd:
                affordable_models.append({
                    "model": model,
                    "estimated_cost": estimated_cost["estimated_cost_usd"]
                })

        if not affordable_models:
            raise ModelRoutingError(
                "No configured model fits the requested budget. "
                "Increase max_cost_usd or reduce max_output_tokens."
            )

        selected = min(
            affordable_models,
            key=lambda item: item["estimated_cost"]
        )

        return selected["model"]["provider"], selected["model"]

    async def route(self, request: RoutingRequest):
        request_id = str(uuid.uuid4())
        start_time = time.perf_counter()

        selected_provider = None
        selected_model_id = None

        try:
            primary_provider, selected_model = self.select_model(request)

            selected_provider = primary_provider
            selected_model_id = selected_model["model_id"]

            estimated_input_tokens = self.estimate_input_tokens(
                request.prompt
            )

            chain = create_fallback_chain(
                primary_provider=primary_provider,
                max_output_tokens=request.max_output_tokens,
                max_cost_usd=request.max_cost_usd,
                estimated_input_tokens=estimated_input_tokens
            )

            result = await chain.ainvoke(request.prompt)

            response_text = result["response"]
            selected_provider = result["provider"]
            selected_model_id = result["model"]

            input_tokens = result["input_tokens"]
            output_tokens = result["output_tokens"]
            total_tokens = result["total_tokens"]

            fallback_used = selected_provider != primary_provider

            cost_data = None

            if input_tokens is not None and output_tokens is not None:
                cost_data = calculate_cost(
                    model=selected_model_id,
                    input_tokens=input_tokens,
                    output_tokens=output_tokens
                )

            estimated_cost_usd = (
                cost_data["estimated_cost_usd"] if cost_data else None
            )

            estimated_cost_inr = (
                cost_data["estimated_cost_inr"] if cost_data else None
            )

            latency = (time.perf_counter() - start_time) * 1000

            explanation = None

            if request.explain:
                if fallback_used:
                    explanation = (
                        f"Primary provider '{primary_provider}' failed. "
                        f"LangChain fallback successfully used "
                        f"'{selected_provider}' with model "
                        f"'{selected_model_id}'."
                    )
                else:
                    explanation = (
                        f"Selected provider '{selected_provider}' "
                        f"successfully generated the response using "
                        f"model '{selected_model_id}'."
                    )

                if request.max_cost_usd is not None:
                    explanation += (
                        f" The request used a budget of "
                        f"${request.max_cost_usd:.8f}."
                    )

            return RoutingResponse(
                status="success",
                request_id=request_id,
                selected_provider=selected_provider,
                selected_model=selected_model_id,
                response=response_text,
                input_tokens=input_tokens,
                output_tokens=output_tokens,
                total_tokens=total_tokens,
                estimated_cost_usd=estimated_cost_usd,
                estimated_cost_inr=estimated_cost_inr,
                latency_ms=round(latency, 2),
                explanation=explanation
            )

        except ModelRoutingError as exc:
            raise ModelRoutingError(
                str(exc),
                request_id=request_id,
                latency_ms=round(
                    (time.perf_counter() - start_time) * 1000, 2
                ),
                selected_provider=selected_provider,
                selected_model=selected_model_id
            ) from exc

        except Exception as exc:
            raise ModelRoutingError(
                f"Model routing failed: {str(exc)}",
                request_id=request_id,
                latency_ms=round(
                    (time.perf_counter() - start_time) * 1000, 2
                ),
                selected_provider=selected_provider,
                selected_model=selected_model_id
            ) from exc


model_router = ModelRouter()
