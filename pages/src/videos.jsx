const App = () => (
  <React.Fragment>
    <Nav /><main><VideosHero /><VideosLatest /><VideosPlaylists /></main><FooterV2 /><EventPopup />
  </React.Fragment>
);
ReactDOM.createRoot(document.getElementById("app")).render(<App />);
