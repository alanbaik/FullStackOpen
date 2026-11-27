const { test, expect, beforeEach, describe } = require("@playwright/test");
const { login, createBlog } = require("./helper");

describe("Blog app", () => {
	beforeEach(async ({ page, request }) => {
		await request.post("/api/testing/reset");
		await request.post("/api/users", {
			data: {
				name: "Matti Luukkainen",
				username: "mluukkai",
				password: "salainen",
			},
		});

		await page.goto("/");
	});

	test("Login form is shown", async ({ page }) => {
		await page.getByRole("link", { name: "login" }).click();
		await expect(page.getByText("Log in to application")).toBeVisible();
	});

	describe("Login", () => {
		test("succeeds with correct credentials", async ({ page }) => {
			await login(page, "mluukkai", "salainen");
			await expect(page.getByText("Matti Luukkainen is logged in")).toBeVisible();
		});

		test("fails with wrong credentials", async ({ page }) => {
			await login(page, "mluukkai", "wrong");

			const errorDiv = page.locator(".error");
			await expect(errorDiv).toContainText("wrong username or password");
			await expect(errorDiv).toHaveCSS("border-style", "solid");
			await expect(errorDiv).toHaveCSS("color", "rgb(255, 0, 0)");

			await expect(page.getByText("Matti Luukkainen is logged in")).not.toBeVisible();
		});
	});

	describe("When logged in", () => {
		beforeEach(async ({ page }) => {
			await login(page, "mluukkai", "salainen");
		});

		test("a new blog can be created", async ({ page }) => {
			await createBlog(page, "mockingbird", "susan", "hungergames.com");
			await expect(page.getByText("mockingbird susan")).toBeVisible();
		});

		describe("a new blog can be edited or deleted", () => {
			beforeEach(async ({ page }) => {
				await createBlog(page, "first blog", "test", "testing.com");
				await createBlog(page, "second blog", "test", "testing.com");
			});

			test("update likes", async ({ page }) => {
				await page.getByRole("link", { name: "second blog test" }).click();
				await page.getByRole("button", { name: "like" }).click();

				await expect(page.getByText("1 likes")).toBeVisible();
			});

			test("delete blog", async ({ page }) => {
				await page.getByRole("link", { name: "second blog test" }).click();

				page.once("dialog", (dialog) => dialog.accept());
				await page.getByRole("button", { name: "remove" }).click();

				await expect(page).toHaveURL("/");
				await expect(page.getByRole("link", { name: "first blog test" })).toBeVisible();
				await expect(page.getByRole("link", { name: "second blog test" })).not.toBeVisible();
			});

			test("only the creator can see the remove button", async ({ page, request }) => {
				await page.getByRole("link", { name: "second blog test" }).click();
				await expect(page.getByRole("button", { name: "remove" })).toBeVisible();

				await request.post("/api/users", {
					data: { name: "Other User", username: "other", password: "secret" },
				});
				await page.getByRole("button", { name: "logout" }).click();
				await login(page, "other", "secret");

				await page.getByRole("link", { name: "second blog test" }).click();

				await expect(page.getByText("added by Matti Luukkainen")).toBeVisible();
				await expect(page.getByRole("button", { name: "remove" })).not.toBeVisible();
			});

			test("blog list is sorted by likes in descending order", async ({ page }) => {
				await page.getByRole("link", { name: "first blog test" }).click();
				await page.getByRole("button", { name: "like" }).click();
				await expect(page.getByText("1 likes")).toBeVisible();
				await page.getByRole("link", { name: "blogs", exact: true }).click();

				await page.getByRole("link", { name: "second blog test" }).click();
				await page.getByRole("button", { name: "like" }).click();
				await expect(page.getByText("1 likes")).toBeVisible();
				await page.getByRole("button", { name: "like" }).click();
				await expect(page.getByText("2 likes")).toBeVisible();
				await page.getByRole("link", { name: "blogs", exact: true }).click();

				const blogs = page.getByTestId("blog");
				await expect(blogs).toHaveCount(2);
				await expect(blogs).toContainText(["second blog test", "first blog test"]);
			});
		});
	});
});
