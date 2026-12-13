import React from 'react';

const services = [
  { number: '01', title: 'CCTV Camera Installation', description: 'Plan and install camera systems for homes, shops, offices and other properties.' },
  { number: '02', title: 'DVR & NVR Setup', description: 'Recording, storage and playback setup for your surveillance system.' },
  { number: '03', title: 'Remote Mobile Viewing', description: 'Get help setting up secure camera viewing on your phone, wherever you are.' },
  { number: '04', title: 'Networking & Connectivity', description: 'Network setup and connectivity support for reliable security systems.' },
  { number: '05', title: 'Repair & Maintenance', description: 'Troubleshooting and maintenance support for existing CCTV installations.' },
  { number: '06', title: 'AMC & Ongoing Support', description: 'Ask about periodic maintenance and support for your installed system.' }
];

export default function PublicSite(){
  const instagram='https://www.instagram.com/swastik_infotech2025/';
  const dm='https://ig.me/m/swastik_infotech2025';
  return <div className="public-site">
    <header className="public-header"><a className="public-brand" href="/"> <span className="brand-mark">S</span><span>SWASTIK <b>INFOTECH</b></span></a><nav><a href="#services">Services</a><a href="#about">About</a><a href="#contact">Contact</a></nav><a className="public-header-cta" href={dm} target="_blank" rel="noreferrer">Enquire now <span>↗</span></a></header>
    <main>
      <section className="public-hero"><div className="public-hero-copy"><span className="public-kicker"><i/> SECURITY & SURVEILLANCE SOLUTIONS</span><h1>See more.<br/><em>Feel safer.</em></h1><p>Practical CCTV and security solutions for your home and business. From installation to ongoing support, Swastik Infotech helps you stay connected to what matters.</p><div className="public-hero-actions"><a className="public-primary" href={dm} target="_blank" rel="noreferrer">Discuss your requirement <span>↗</span></a><a className="public-secondary" href="#services">Explore services <span>↓</span></a></div><div className="public-location"><span>⌖</span> Serving Malegaon and nearby areas</div></div><div className="public-hero-art" aria-label="Illustration of a CCTV security camera"><div className="art-grid"/><div className="art-orbit orbit-one"/><div className="art-orbit orbit-two"/><div className="camera-glow"/><div className="camera-body"><div className="camera-top"/><div className="camera-lens"><i/></div><div className="camera-side"/></div><div className="camera-mount"/><div className="art-tag"><span/> SECURITY THAT STAYS IN VIEW</div><div className="art-number">01 <small>/ 06</small></div></div></section>
      <section className="public-trust-strip"><span>SECURITY FOR EVERYDAY SPACES</span><b>Homes</b><i/> <b>Shops</b><i/> <b>Offices</b><i/> <b>Workplaces</b></section>
      <section className="public-services" id="services"><div className="public-section-heading"><div><span className="public-kicker">WHAT WE DO</span><h2>Security solutions,<br/><em>made straightforward.</em></h2></div><p>Choose the support you need. We’ll help you understand the right setup for your space and requirements.</p></div><div className="public-service-grid">{services.map(s=><article className="public-service-card" key={s.number}><span className="service-number">{s.number}</span><div className="service-arrow">↗</div><h3>{s.title}</h3><p>{s.description}</p></article>)}</div></section>
      <section className="public-about" id="about"><div className="about-visual"><div className="about-ring"/><div className="about-center"><span className="brand-mark">S</span><b>SWASTIK<br/>INFOTECH</b><small>SECURITY SOLUTIONS</small></div><span className="about-caption">SMARTER SECURITY STARTS WITH THE RIGHT SETUP</span></div><div className="about-copy"><span className="public-kicker">ABOUT SWASTIK INFOTECH</span><h2>Technology that helps you <em>stay aware.</em></h2><p>We focus on practical surveillance and security solutions, with support across the installation journey—from understanding your requirements to setup and maintenance.</p><p>Whether it’s a home, retail space or workplace, the goal is simple: a system that fits your needs and is easy to use.</p><div className="about-points"><span><b>01</b> Understand your space</span><span><b>02</b> Plan the right setup</span><span><b>03</b> Install and support</span></div></div></section>
      <section className="public-cta" id="contact"><div><span className="public-kicker">LET’S TALK SECURITY</span><h2>Have a space to secure?</h2><p>Tell us what you need. Start a conversation with Swastik Infotech on Instagram.</p></div><a className="public-primary" href={dm} target="_blank" rel="noreferrer">Message us on Instagram <span>↗</span></a></section>
    </main>
    <footer className="public-footer"><a className="public-brand" href="/"><span className="brand-mark">S</span><span>SWASTIK <b>INFOTECH</b></span></a><span>Security & surveillance solutions · Malegaon</span><a href={instagram} target="_blank" rel="noreferrer">Instagram ↗</a><small>© {new Date().getFullYear()} Swastik Infotech. All rights reserved.</small></footer>
    <a className="public-float" href={dm} target="_blank" rel="noreferrer" aria-label="Message Swastik Infotech on Instagram">DM ↗</a>
  </div>;
}
