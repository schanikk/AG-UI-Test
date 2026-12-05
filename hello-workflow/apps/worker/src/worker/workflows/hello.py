import mistralai.workflows as workflows
from pydantic import BaseModel


class HelloInput(BaseModel):
    name: str


@workflows.activity()
async def build_greeting(name: str) -> dict:
    return {"message": f"Hello, {name}! Welcome to Mistral Workflows."}


@workflows.workflow.define(name="hello_workflow")
class HelloWorkflow:
    @workflows.workflow.entrypoint
    async def run(self, hello: HelloInput) -> dict:
        return await build_greeting(hello.name)
