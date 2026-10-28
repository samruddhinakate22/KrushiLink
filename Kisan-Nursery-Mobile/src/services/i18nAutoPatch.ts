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

// (Sections 3, 4, 5 removed: Native Text and TextInput component wrappers handle all UI translations without thrashing the JSX render tree)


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
