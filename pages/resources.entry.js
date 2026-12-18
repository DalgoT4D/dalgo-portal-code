;(function(){
// NO <NewsletterPopup />. The library already closes on the newsletter band, and a pop-up
// asking for the same address over the top of it is the same ask twice in one scroll. The
// pop-up belongs on pages that have no band of their own.
const App=()=>/*#__PURE__*/React.createElement(React.Fragment,null,/*#__PURE__*/React.createElement(Nav,null),/*#__PURE__*/React.createElement("main",{id:"main"},/*#__PURE__*/React.createElement(ResourceLibrary,null)),/*#__PURE__*/React.createElement(FooterV2,null));ReactDOM.createRoot(document.getElementById("app")).render(/*#__PURE__*/React.createElement(App,null));
})();