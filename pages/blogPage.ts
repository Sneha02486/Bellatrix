import { Page } from "@playwright/test";

export class BlogPage {
  page: Page;
  articleTitleLinks: any;
  postImages: any;

  constructor(page: Page) {
    this.page = page;
    this.articleTitleLinks = page.locator("article h2 a, .post h2 a");
    this.postImages = page.locator("article img, .post img");
  }

  /** Opens the Blog listing. */
  async open() {
    await this.page.goto("/blog/");
  }

  /** Returns article links. */
  getArticleLinks() {
    return this.articleTitleLinks;
  }

  /** Opens an article by its title.
   * @param title Exact article title. */
  async openArticle(title: string) {
    const articleLink = this.page
      .getByRole("link", { name: title, exact: true })
      .first();
    await articleLink.click();
  }

  /** Returns the image elements in the current blog page. */
  getImages() {
    return this.postImages;
  }
}
