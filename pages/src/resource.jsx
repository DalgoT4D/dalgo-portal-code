// NO <NewsletterPopup />. A guide page's whole job is the download form in it; a second
// form sliding over that one competes with the thing the visitor came for.
const App = () => (
  <React.Fragment>
    <Nav /><main id="main"><PageResource /></main><FooterV2 />
  </React.Fragment>
);
ReactDOM.createRoot(document.getElementById("app")).render(<App />);
