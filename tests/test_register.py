
from app.providers.registry import provider_registry

# Retrieve Gemini
gemini = provider_registry.get_provider("gemini")

# Retrieve OpenRouter
openrouter = provider_registry.get_provider("openrouter")

print("Gemini:", type(gemini).__name__)
print("OpenRouter:", type(openrouter).__name__)

# Display registered providers
print("Available providers:")

for name in provider_registry.get_all_providers():
    print("-", name)

# Test invalid provider
try:
    provider_registry.get_provider("unsupported")
except ValueError as error:
    print("Error:", error)
