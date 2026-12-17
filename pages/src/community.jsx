// The recordings band moved to /videos on 7 Dec 2026, with the Education Hub band removed
// on 3 Dec. What is left is what the page is actually for: the people, the newsletters they
// get and the blogs the team writes. CommunityVideos is still defined in
// components/PageCommunity.jsx if it is ever needed here again.
const App = () => (
  <React.Fragment>
    <Nav /><main id="main"><CommunityHero /><CommunityNewsletters /><CommunityBlogs /><CommunityWhatsApp /></main><FooterV2 /><EventPopup />
  </React.Fragment>
);
ReactDOM.createRoot(document.getElementById("app")).render(<App />);
