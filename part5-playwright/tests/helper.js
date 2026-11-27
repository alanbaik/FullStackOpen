const login = async (page, username, password) => {
	await page.getByRole("link", { name: "login" }).click();
	await page.getByLabel("username").fill(username);
	await page.getByLabel("password").fill(password);
	await page.getByRole("button", { name: "login" }).click();
};

const createBlog = async (page, title, author, url) => {
	await page.getByRole("link", { name: "new blog" }).click();
	await page.getByLabel("Title:").fill(title);
	await page.getByLabel("Author:").fill(author);
	await page.getByLabel("URL:").fill(url);
	await page.getByRole("button", { name: "Create" }).click();
	await page.getByRole("link", { name: `${title} ${author}` }).waitFor();
};

export { login, createBlog };
