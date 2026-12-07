const App = () => (
  <React.Fragment>
    <Nav /><main><EventsHero /><EventsOnline /><EventsInPerson /><EventsCTA /></main><FooterV2 />
  </React.Fragment>
);
ReactDOM.createRoot(document.getElementById("app")).render(<App />);
