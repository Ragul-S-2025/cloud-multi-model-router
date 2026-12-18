from app.core.exceptions import (
    ApplicationError,
    ConfigurationError,
    ProviderError,
    ModelRoutingError,
    ModelExecutionError,
    EvaluationError,
    AuthenticationError,
    DatabaseError,
    MCPError,
)

try:
    raise ProviderError("Gemini API connection failed")

except ProviderError as error:
    print("Provider Error:", error)

except ApplicationError as error:
    print("Application Error:", error)


try:
    raise ConfigurationError("API key is missing")

except ConfigurationError as error:
    print("Configuration Error:", error)