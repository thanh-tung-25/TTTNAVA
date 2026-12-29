// Lets Enter activate the visible next/continue button of a study view without
// stealing Enter from text fields, focused buttons/links or open dialogs.
const typingSelector='textarea, select, input:not([type=radio]):not([type=checkbox]):not([type=button]):not([type=submit]):not([type=reset]), [contenteditable="true"]';
function usesNativeEnter(target){
 if(!(target instanceof Element))return false;
 if(target.closest(typingSelector))return true;
 const control=target.closest('button, a[href], summary, [role="button"], [role="link"]');
 return Boolean(control&&!control.disabled&&!control.closest('[hidden]'));
}
export function enterAction(button){
 if(button)button.setAttribute('data-enter-action','');
 return button;
}
document.addEventListener('keydown',event=>{
 if(event.key!=='Enter'||event.repeat||event.isComposing||event.keyCode===229||event.defaultPrevented)return;
 if(event.altKey||event.ctrlKey||event.metaKey||event.shiftKey)return;
 if(document.querySelector('dialog[open]'))return;
 if(usesNativeEnter(event.target))return;
 const action=[...document.querySelectorAll('[data-enter-action]')].find(button=>!button.disabled&&button.getClientRects().length);
 if(!action)return;
 event.preventDefault();
 action.click();
});
