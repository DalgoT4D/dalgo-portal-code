const App = () => (
  <React.Fragment>
    <Nav /><main><EventsHero /><UpcomingEvents /><PastSessions /><EventsCTA /></main><FooterV2 />
  </React.Fragment>
);
ReactDOM.createRoot(document.getElementById("app")).render(<App />);
