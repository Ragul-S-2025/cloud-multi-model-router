
class ApplicationError(Exception):
    """Base exception for the application."""
    pass


class ConfigurationError(ApplicationError):
    pass


class ProviderError(ApplicationError):
    pass


class ModelRoutingError(ApplicationError):
    def __init__(
        self,
        message: str,
        request_id: str | None = None,
        latency_ms: float | None = None,
        selected_provider: str | None = None,
        selected_model: str | None = None
    ):
        super().__init__(message)

        self.request_id = request_id
        self.latency_ms = latency_ms
        self.selected_provider = selected_provider
        self.selected_model = selected_model


class ModelExecutionError(ApplicationError):
    pass


class EvaluationError(ApplicationError):
    pass


class AuthenticationError(ApplicationError):
    pass


class DatabaseError(ApplicationError):
    pass


class MCPError(ApplicationError):
    pass
