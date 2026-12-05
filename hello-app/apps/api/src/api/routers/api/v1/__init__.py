from fastapi import HTTPException, params
from mistralai_capabilities.apps.tokens import current_token


def require_caller() -> None:
    if not current_token():
        raise HTTPException(status_code=401, detail="This route requires a caller token.")


dependencies: tuple[params.Depends, ...] = (params.Depends(require_caller),)
