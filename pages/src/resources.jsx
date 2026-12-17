// NO <NewsletterPopup />. The library already closes on the newsletter band, and a pop-up
// asking for the same address over the top of it is the same ask twice in one scroll. The
// pop-up belongs on pages that have no band of their own.
const App = () => (
  <React.Fragment>
    <Nav /><main id="main"><ResourceLibrary /></main><FooterV2 />
  </React.Fragment>
);
ReactDOM.createRoot(document.getElementById("app")).render(<App />);
