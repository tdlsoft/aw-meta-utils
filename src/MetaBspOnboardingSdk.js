/**
 * WhatsApp Business & Workspace Registration SDK
 * Manages the full registration flow for both Meta and AiSensy BSP types
 */

/**
 * @typedef {Object} MetaBspOnboardingHandlers
 * @property {() => void | Promise<void>} [onTenantOnboardingStarted]
 * @property {(params: { businessCode: string, workspaceUuid: string }) => Promise<*>} [onUnregisterDepartment]
 *   Performs department deregistration through the host app's authenticated API client.
 * @property {(params: { businessCode: string, workspaceUuid: string }) => Promise<*>} [onReactivateWorkspace]
 *   Reactivates AiSensy billing through the host app's authenticated API client.
 * @property {(error: Error) => void} [onError]
 * @property {() => void} [onCancel]
 */

export class MetaBspOnboardingSdk {
  /**
   * @param {MetaBspOnboardingHandlers} handlers
   */
  constructor(handlers = {}) {
    this.onTenantOnboardingStarted = handlers.onTenantOnboardingStarted ?? (() => {});
    this._onUnregisterDepartment = handlers.onUnregisterDepartment;
    this._onReactivateWorkspace = handlers.onReactivateWorkspace;
    this._onError = handlers.onError ?? ((err) => console.error('[whatsapp-registration]', err));
    this._onCancel = handlers.onCancel ?? (() => {});
  }

  /**
   * Delegate department deregistration to the host app's authenticated API client.
   * @param {{ businessCode: string, workspaceUuid: string }} params
   * @returns {Promise<*>}
   */
  async unregisterDepartment(params = {}) {
    const { businessCode, workspaceUuid } = params || {};
    if (!businessCode || !workspaceUuid) {
      const error = new Error('unregisterDepartment() requires { businessCode, workspaceUuid }');
      this._onError(error);
      throw error;
    }

    if (typeof this._onUnregisterDepartment !== 'function') {
      const error = new Error('onUnregisterDepartment handler is required to unregister a department');
      this._onError(error);
      throw error;
    }

    try {
      return await this._onUnregisterDepartment({ businessCode, workspaceUuid });
    } catch (error) {
      this._onError(error);
      throw error;
    }
  }

  /**
   * Delegate project billing reactivation to the host app's authenticated API client.
   * @param {{ businessCode: string, workspaceUuid: string }} params
   * @returns {Promise<*>}
   */
  async reactivateWorkspace(params = {}) {
    const { businessCode, workspaceUuid } = params || {};
    if (!businessCode || !workspaceUuid) {
      const error = new Error('reactivateWorkspace() requires { businessCode, workspaceUuid }');
      this._onError(error);
      throw error;
    }

    if (typeof this._onReactivateWorkspace !== 'function') {
      const error = new Error('onReactivateWorkspace handler is required to reactivate a workspace');
      this._onError(error);
      throw error;
    }

    try {
      return await this._onReactivateWorkspace({
        businessCode,
        workspaceUuid,
      });
    } catch (error) {
      this._onError(error);
      throw error;
    }
  }

  /**
   * Launch signup flow (for any BSP type)
   * @param {string} embeddedSignupUrl
   * @returns {Promise<void>}
   */
  async launchSignup(embeddedSignupUrl) {
    if (!embeddedSignupUrl) {
      this._onError(new Error('AiSensy signup URL is required'));
      return;
    }

    await Promise.resolve(this.onTenantOnboardingStarted());

    // Open AiSensy signup in a popup or redirect
    const w = 600, h = 800;
    const left = window.screenX + (window.outerWidth - w) / 2;
    const top = window.screenY + (window.outerHeight - h) / 2;
    const popup = window.open(embeddedSignupUrl, 'aisensy-signup', `width=${w},height=${h},left=${left},top=${top}`);

    if (!popup) {
      this._onError(new Error('Failed to open AiSensy signup window'));
      return;
    }
  }

}
