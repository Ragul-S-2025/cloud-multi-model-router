
from app.providers.catalog import (
    get_all_models,
    get_models_by_provider,
    get_model
)

print("ALL MODELS")
for model in get_all_models():
    print(model["model_id"], "-", model["provider"])

print("\nGEMINI MODELS")
print(get_models_by_provider("gemini"))

print("\nMODEL LOOKUP")
print(get_model("gemini-2.5-flash"))

print("\nUNKNOWN MODEL")
print(get_model("unknown-model"))
