const App = () => (
  <React.Fragment>
    <Nav /><main id="main"><EventsHero /><EventsUpcoming /><EventsCTA /></main><FooterV2 />
  </React.Fragment>
);
ReactDOM.createRoot(document.getElementById("app")).render(<App />);
