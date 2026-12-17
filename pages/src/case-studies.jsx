const App = () => (
  <React.Fragment>
    <Nav /><main id="main"><ImpactHero /><ImpactTestimonial /><BrowseCaseStudies /><Marquee /><FaqMini page="impact" /></main><FooterV2 />
  </React.Fragment>
);
ReactDOM.createRoot(document.getElementById("app")).render(<App />);
