import React from 'react';
import { translateText, getAppLanguage, AppLanguage } from './translator';

let ReactNative: any;
try {
  ReactNative = require('react-native');
} catch (e) {}

let ReactNativeWeb: any;
try {
  ReactNativeWeb = require('react-native-web');
} catch (e) {}

// Intercept children
function patchChildren(children: any, lang: AppLanguage): any {
  if (typeof children === 'string') {
    return translateText(children, lang);
  }
  if (Array.isArray(children)) {
    return children.map((c) => (typeof c === 'string' ? translateText(c, lang) : c));
  }
  return children;
}

// 1. Direct Component Wrapper for Text
function wrapTextComponent(OriginalText: any) {
  if (!OriginalText || (OriginalText as any).__isPatched) return OriginalText;

  const PatchedText = React.forwardRef(function (this: any, props: any, ref: any) {
    const lang = getAppLanguage();
    let p = props;
    if (props && props.children !== undefined) {
      p = { ...props, children: patchChildren(props.children, lang) };
    }
    return React.createElement(OriginalText, { ...p, ref });
  });

  Object.assign(PatchedText, OriginalText);
  (PatchedText as any).__isPatched = true;
  (PatchedText as any).displayName = 'Text';
  return PatchedText;
}

// 2. Direct Component Wrapper for TextInput
function wrapTextInputComponent(OriginalTextInput: any) {
  if (!OriginalTextInput || (OriginalTextInput as any).__isPatched) return OriginalTextInput;

  const PatchedTextInput = React.forwardRef(function (this: any, props: any, ref: any) {
    const lang = getAppLanguage();
    let p = props;
    if (props && typeof props.placeholder === 'string') {
      p = { ...props, placeholder: translateText(props.placeholder, lang) };
    }
    return React.createElement(OriginalTextInput, { ...p, ref });
  });

  Object.assign(PatchedTextInput, OriginalTextInput);
  (PatchedTextInput as any).__isPatched = true;
  (PatchedTextInput as any).displayName = 'TextInput';
  return PatchedTextInput;
}

// Apply Component Wrappers on ReactNative
try {
  if (ReactNative) {
    const origText = ReactNative.Text;
    const patchedText = wrapTextComponent(origText);
    try {
      Object.defineProperty(ReactNative, 'Text', {
        configurable: true,
        enumerable: true,
        get: () => patchedText,
      });
    } catch (e) {
      ReactNative.Text = patchedText;
    }

    try {
      const internalText = require('react-native/Libraries/Text/Text');
      if (internalText) internalText.default = patchedText;
    } catch (e) {}

    const origTextInput = ReactNative.TextInput;
    const patchedTextInput = wrapTextInputComponent(origTextInput);
    try {
      Object.defineProperty(ReactNative, 'TextInput', {
        configurable: true,
        enumerable: true,
        get: () => patchedTextInput,
      });
    } catch (e) {
      ReactNative.TextInput = patchedTextInput;
    }

    try {
      const internalTextInput = require('react-native/Libraries/Components/TextInput/TextInput');
      if (internalTextInput) internalTextInput.default = patchedTextInput;
    } catch (e) {}
  }
} catch (e) {
  console.warn('ReactNative component patch error', e);
}

// Apply Component Wrappers on ReactNativeWeb
try {
  if (ReactNativeWeb) {
    if (ReactNativeWeb.Text) {
      ReactNativeWeb.Text = wrapTextComponent(ReactNativeWeb.Text);
    }
    if (ReactNativeWeb.TextInput) {
      ReactNativeWeb.TextInput = wrapTextInputComponent(ReactNativeWeb.TextInput);
    }
  }
} catch (e) {}

// 3. Intercept react/jsx-runtime
try {
  const jsxRuntime = require('react/jsx-runtime');
  if (jsxRuntime && jsxRuntime.jsx && !(jsxRuntime.jsx as any).__isPatched) {
    const origJsx = jsxRuntime.jsx;
    const origJsxs = jsxRuntime.jsxs;

    const wrappedJsx = function (this: any, type: any, props: any, key: any) {
      const lang = getAppLanguage();
      if (props) {
        let p = props;
        let modified = false;

        if (props.children !== undefined && (typeof props.children === 'string' || Array.isArray(props.children))) {
          p = { ...p, children: patchChildren(props.children, lang) };
          modified = true;
        }

        if (typeof props.placeholder === 'string') {
          p = modified ? p : { ...p };
          p.placeholder = translateText(props.placeholder, lang);
          modified = true;
        }

        if (typeof props.title === 'string') {
          p = modified ? p : { ...p };
          p.title = translateText(props.title, lang);
          modified = true;
        }

        return origJsx.call(this, type, p, key);
      }
      return origJsx.call(this, type, props, key);
    };
    (wrappedJsx as any).__isPatched = true;
    jsxRuntime.jsx = wrappedJsx;

    if (origJsxs) {
      const wrappedJsxs = function (this: any, type: any, props: any, key: any) {
        const lang = getAppLanguage();
        if (props) {
          let p = props;
          let modified = false;

          if (props.children !== undefined && (typeof props.children === 'string' || Array.isArray(props.children))) {
            p = { ...p, children: patchChildren(props.children, lang) };
            modified = true;
          }

          if (typeof props.placeholder === 'string') {
            p = modified ? p : { ...p };
            p.placeholder = translateText(props.placeholder, lang);
            modified = true;
          }

          if (typeof props.title === 'string') {
            p = modified ? p : { ...p };
            p.title = translateText(props.title, lang);
            modified = true;
          }

          return origJsxs.call(this, type, p, key);
        }
        return origJsxs.call(this, type, props, key);
      };
      (wrappedJsxs as any).__isPatched = true;
      jsxRuntime.jsxs = wrappedJsxs;
    }
  }
} catch (e) {
  console.warn('jsx-runtime patch error', e);
}

// 4. Intercept react/jsx-dev-runtime
try {
  const jsxDevRuntime = require('react/jsx-dev-runtime');
  if (jsxDevRuntime && jsxDevRuntime.jsxDEV && !(jsxDevRuntime.jsxDEV as any).__isPatched) {
    const origJsxDEV = jsxDevRuntime.jsxDEV;

    const wrappedJsxDEV = function (
      this: any,
      type: any,
      props: any,
      key: any,
      isStaticChildren: any,
      source: any,
      self: any
    ) {
      const lang = getAppLanguage();
      if (props) {
        let p = props;
        let modified = false;

        if (props.children !== undefined && (typeof props.children === 'string' || Array.isArray(props.children))) {
          p = { ...p, children: patchChildren(props.children, lang) };
          modified = true;
        }

        if (typeof props.placeholder === 'string') {
          p = modified ? p : { ...p };
          p.placeholder = translateText(props.placeholder, lang);
          modified = true;
        }

        if (typeof props.title === 'string') {
          p = modified ? p : { ...p };
          p.title = translateText(props.title, lang);
          modified = true;
        }

        return origJsxDEV.call(this, type, p, key, isStaticChildren, source, self);
      }
      return origJsxDEV.call(this, type, props, key, isStaticChildren, source, self);
    };
    (wrappedJsxDEV as any).__isPatched = true;
    jsxDevRuntime.jsxDEV = wrappedJsxDEV;
  }
} catch (e) {
  console.warn('jsx-dev-runtime patch error', e);
}

// 5. Intercept React.createElement
try {
  const origCreateElement = React.createElement;
  if (!(origCreateElement as any).__isPatched) {
    const wrappedCreateElement = function (this: any, type: any, props: any, ...children: any[]) {
      const lang = getAppLanguage();
      let p = props;
      if (props) {
        if (typeof props.placeholder === 'string') {
          p = { ...p, placeholder: translateText(props.placeholder, lang) };
        }
        if (typeof props.title === 'string') {
          p = { ...p, title: translateText(props.title, lang) };
        }
      }
      const translatedChildren = children.map((c) =>
        typeof c === 'string' ? translateText(c, lang) : c
      );
      return origCreateElement.call(this, type, p, ...translatedChildren);
    };
    (wrappedCreateElement as any).__isPatched = true;
    (React as any).createElement = wrappedCreateElement;
  }
} catch (e) {
  console.warn('createElement patch error', e);
}

// 6. Intercept ReactNative.Alert.alert
try {
  if (ReactNative && ReactNative.Alert && ReactNative.Alert.alert && !(ReactNative.Alert.alert as any).__isPatched) {
    const origAlert = ReactNative.Alert.alert;
    const wrappedAlert = function (this: any, title: any, message?: any, buttons?: any, options?: any) {
      const lang = getAppLanguage();
      const trTitle = typeof title === 'string' ? translateText(title, lang) : title;
      const trMessage = typeof message === 'string' ? translateText(message, lang) : message;
      const trButtons = Array.isArray(buttons)
        ? buttons.map((b) => ({
            ...b,
            text: typeof b.text === 'string' ? translateText(b.text, lang) : b.text,
          }))
        : buttons;
      return origAlert.call(ReactNative.Alert, trTitle, trMessage, trButtons, options);
    };
    (wrappedAlert as any).__isPatched = true;
    ReactNative.Alert.alert = wrappedAlert;
  }
} catch (e) {
  console.warn('Alert.alert patch error', e);
}

export {};
