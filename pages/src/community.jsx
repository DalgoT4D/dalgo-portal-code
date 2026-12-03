// The Education Hub band was removed from this page on 3 Dec 2026, together with the
// Resource Library entries in the nav and the footer. The whole section goes, not just its
// button: a heading reading "Take the guides with you" above a dead end is worse than no
// band at all. CommunityLibraryBand is still defined in components/PageCommunity.jsx, so
// putting <CommunityLibraryBand /> back below restores it.
const App = () => (
  <React.Fragment>
    <Nav /><main><CommunityHero /><CommunityVideos /><CommunityNewsletters /><CommunityBlogs /><CommunityWhatsApp /></main><FooterV2 />
  </React.Fragment>
);
ReactDOM.createRoot(document.getElementById("app")).render(<App />);
