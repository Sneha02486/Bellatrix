import { Page } from '@playwright/test';

export class ContactFormPage {
  page: Page;
  submitButton: any;
  feedbackMessages: any;
  emailUpdatesCheckbox: any;

  constructor(page: Page) {
    this.page = page;
    this.submitButton = page.getByRole('button', { name: 'Submit' });
    this.feedbackMessages = page.locator('.wpcf7-not-valid-tip, .wpcf7-response-output, [role="alert"]');
    this.emailUpdatesCheckbox = page.getByLabel('Email updates');
  }

  /** Opens the conference Contact Form. */
  async open() {
    await this.page.goto('/contact-form/');
  }

  /** Returns a form control by its label. 
   * @param label Accessible field label. */
  getField(label: string) {
    return this.page.getByLabel(label).first();
  }

  /** Fills a labeled control. 
   * @param label Accessible field label. 
   * @param value Input value. */
  async fill(label: string, value: string) {
    const inputField = this.getField(label);
    await inputField.fill(value);
  }

  /** Selects a labeled option. 
   * @param label Field label. 
   * @param value Option label or value. 
   * */
  async select(label: string, value: string) {
    const field = this.getField(label);
    const tagName = await field.evaluate((el: any) => el.tagName);

    if (tagName === 'SELECT') {
      await field.selectOption({ label: value });
    } else {
      const optionButton = this.page.getByLabel(value, { exact: true });
      await optionButton.check();
    }
  }

  /** Submits the form once. */
  async submit() {
    await this.submitButton.click();
  }

  /** Returns visible validation and submission feedback. */
  getMessages() {
    return this.feedbackMessages;
  }

  /** Returns the email-updates checkbox. */
  getEmailUpdatesCheckbox() {
    return this.emailUpdatesCheckbox;
  }

  /** Checks whether a radio or checkbox option is selected. 
   * @param option Visible option label. 
   * */
  async isChoiceSelected(option: string) {
    const control = this.page.getByLabel(option, { exact: true }).first();
    const inputType = await control.getAttribute('type');

    if (inputType === 'radio' || inputType === 'checkbox') {
      return await control.isChecked();
    }

    const value = await control.inputValue();
    return value !== '';
  }
}
