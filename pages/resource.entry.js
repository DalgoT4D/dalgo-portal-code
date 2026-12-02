;(function(){
// NO NewsletterPopup ON THIS PAGE. It used to mount here, and it was the wrong surface twice
// over (removed 2 Dec 2026):
//
//   · The pop-up opens at 50% scroll. Its one guard, bandVisible(), only suppresses it while
//     the newsletter band is on screen — and `.rsl-news` exists on resources.html ALONE. So on
//     a guide page the guard could never fire, and the pop-up landed mid-form, or straight on
//     top of the thank-you state after someone had just handed over their email.
//   · Asking for a newsletter signup next to a download form is two email asks on one
//     screen, and the download is the one that matters.
//
// A visitor on these pages is already being asked for an email by something better targeted.
// Asking twice in one screen loses both. The pop-up still runs everywhere it belongs.
const App=()=>/*#__PURE__*/React.createElement(React.Fragment,null,/*#__PURE__*/React.createElement(Nav,null),/*#__PURE__*/React.createElement("main",null,/*#__PURE__*/React.createElement(PageResource,null)),/*#__PURE__*/React.createElement(FooterV2,null));ReactDOM.createRoot(document.getElementById("app")).render(/*#__PURE__*/React.createElement(App,null));
})();