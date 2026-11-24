import { render, screen } from "@testing-library/react";
import Form from "./Form";
import userEvent from "@testing-library/user-event";

test("<Form /> creates blog and calls onSubmit", async () => {
    const handleCreate = vi.fn();
    const user = userEvent.setup();

    const { container } = render(<Form handleCreate={handleCreate} />);

    const inputTitle = container.querySelector("#blog-title");
    const inputAuthor = container.querySelector("#blog-author");
    const inputUrl = container.querySelector("#blog-url");

    const sendButton = screen.getByText("Create");

    await user.type(inputTitle, "this is the title");
    await user.type(inputAuthor, "this is author");
    await user.type(inputUrl, "www.url.com");

    await user.click(sendButton);

    console.log(handleCreate.mock.calls);

    expect(handleCreate.mock.calls).toHaveLength(1);
    expect(handleCreate.mock.calls[0][0].title).toBe("this is the title");
    expect(handleCreate.mock.calls[0][0].author).toBe("this is author");
    expect(handleCreate.mock.calls[0][0].url).toBe("www.url.com");

});
