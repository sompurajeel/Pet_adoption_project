import { api } from "../api.js";
import PetTag from "../components/PetTag.jsx";
import { Loading, useLoad } from "../components/ui.jsx";
import { Link, go } from "../router.jsx";

const CATEGORIES = [
  ["🐕", "Dogs", "Loyal by nature"],
  ["🐈", "Cats", "Independent spirits"],
  ["🐇", "Small pets", "Little personalities"],
  ["🐾", "Every pet", "Meet them all"],
];

export default function Home() {
  const { data: pets, loading } = useLoad(
    async () => (await api.get("/api/pets/search", { params: { status: "AVAILABLE" } })).data,
    [],
  );
  const featured = (pets || []).slice(0, 3);

  return (
    <>
      <section className="market-hero">
        <div className="market-hero-inner">
          <div className="market-copy">
            <span className="market-kicker"><i /> A better beginning starts here</span>
            <h1>Good days start<br />with <em>good company.</em></h1>
            <p>Meet adoptable pets from shelters in your community. Take your time, find your match, and make room for a little more love.</p>
            <form className="hero-search" onSubmit={(event) => { event.preventDefault(); go("/pets"); }}>
              <span aria-hidden="true">⌕</span>
              <input aria-label="Search available pets" placeholder="Search by pet name, breed or type" />
              <button className="btn primary" type="submit">Find a pet <span aria-hidden="true">→</span></button>
            </form>
            <div className="market-proof"><span className="proof-avatars"><b>🐶</b><b>🐱</b><b>🐰</b></span><span><strong>Local shelters, real stories</strong><small>Every listing is looking for a home</small></span></div>
          </div>
          <div className="market-visual" aria-label="Pets looking for a home">
            <div className="market-photo market-photo-main"><img src="/images/buddy.jpg" alt="Buddy, ready to meet his new family" /><span className="photo-caption"><b>Buddy</b><small>Professional napper · Good listener</small></span></div>
            <div className="market-photo market-photo-side"><img src="/images/milo.jpg" alt="Milo, a friendly pet" /></div>
            <div className="market-photo market-photo-small"><img src="/images/rocky.jpg" alt="Rocky, a playful pet" /></div>
            <div className="market-note"><span>✳</span><b>Somewhere,<br />your best friend<br />is waiting.</b></div>
          </div>
        </div>
      </section>

      <section className="market-categories">
        <div className="market-container">
          <div className="category-heading"><div><span className="eyebrow">A GOOD PLACE TO START</span><h2>Who’s joining your family?</h2></div><Link to="/pets" className="text-link">Browse all pets <span aria-hidden="true">→</span></Link></div>
          <div className="category-list">
            {CATEGORIES.map(([icon, title, subtitle]) => <Link to="/pets" className="category-link" key={title}><span className="category-icon" aria-hidden="true">{icon}</span><span className="category-copy"><strong>{title}</strong><small>{subtitle}</small></span><span className="category-arrow" aria-hidden="true">↗</span></Link>)}
          </div>
        </div>
      </section>

      <section className="section featured-section">
        <div className="section-head"><div><span className="eyebrow">READY WHEN YOU ARE</span><h2>Meet a few lovely faces</h2><p className="muted section-subtitle">Every pet has a story. Maybe the next chapter starts with you.</p></div><Link to="/pets" className="text-link">See all available pets <span aria-hidden="true">→</span></Link></div>
        {loading && <Loading />}
        {!loading && featured.length === 0 && <p className="muted">There are no available pets listed just yet. Please check back soon.</p>}
        <div className="tag-grid">{featured.map((pet) => <PetTag key={pet.id} pet={pet} onOpen={() => go("/pets")} />)}</div>
      </section>

      <section className="adoption-band"><div className="adoption-band-inner"><div><span className="eyebrow">A THOUGHTFUL WAY TO ADOPT</span><h2>Big love. A few simple steps.</h2><p>Get to know a pet, tell their shelter a little about your home, and follow your request along the way.</p></div><ol className="adoption-steps"><li><b>01</b><span><strong>Find your match</strong><small>Browse real pets from local shelters.</small></span></li><li><b>02</b><span><strong>Say hello</strong><small>Send an adoption request to the shelter.</small></span></li><li><b>03</b><span><strong>Start your story</strong><small>Keep up with your request right here.</small></span></li></ol></div></section>
      <section className="shelter-cta"><div><span className="eyebrow">GOOD PEOPLE DOING GOOD WORK</span><h2>Meet the shelters behind the listings.</h2><p>Get to know the local teams caring for pets and helping them find a family.</p></div><Link to="/shelters" className="btn primary large">Explore shelters <span aria-hidden="true">→</span></Link></section>
    </>
  );
}
