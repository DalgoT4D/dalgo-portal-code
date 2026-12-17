const App = () => (
  <React.Fragment>
    <Nav /><main id="main"><ConsultingHero /><ConsultantsDesk /><StrategicExpertise /><ConsultingFinalCTA /></main><FooterV2 />
  </React.Fragment>
);
ReactDOM.createRoot(document.getElementById("app")).render(<App />);
