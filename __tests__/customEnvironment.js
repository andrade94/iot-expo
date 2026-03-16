/**
 * Custom Jest Test Environment
 * Extends the default environment and sets up expo globals
 */
const NodeEnvironment = require('jest-environment-node').TestEnvironment;

class CustomExpoEnvironment extends NodeEnvironment {
  constructor(config, context) {
    super(config, context);

    // Set up React Native globals
    this.global.__DEV__ = true;

    // Set up global expo object before tests run
    this.global.expo = {
      EventEmitter: class EventEmitter {
        constructor() {
          this.listeners = new Map();
        }
        addListener(eventName, listener) {
          if (!this.listeners.has(eventName)) {
            this.listeners.set(eventName, []);
          }
          this.listeners.get(eventName).push(listener);
          return { remove: () => this.removeListener(eventName, listener) };
        }
        removeListener(eventName, listener) {
          const list = this.listeners.get(eventName);
          if (list) {
            const index = list.indexOf(listener);
            if (index > -1) list.splice(index, 1);
          }
        }
        emit(eventName, ...args) {
          const list = this.listeners.get(eventName);
          if (list) list.forEach((fn) => fn(...args));
        }
      },
      modules: {},
      uuidv4: () => 'test-uuid-' + Math.random().toString(36).substr(2, 9),
      uuidv5: () => 'test-uuid-' + Math.random().toString(36).substr(2, 9),
    };
  }

  async setup() {
    await super.setup();
  }

  async teardown() {
    await super.teardown();
  }
}

module.exports = CustomExpoEnvironment;
