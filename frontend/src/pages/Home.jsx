// frontend/src/pages/Home.jsx
import React, { useState, useEffect } from 'react';
import Menu from '../components/Menu';
import ItineraireCard from '../components/ItineraireCard';
import '../style/home.css';
import useTemplateInteractions from "../hooks/useTemplateInteractions";
import { revealSections, handleInputChange, handleSubmit } from '../assets/home.js';

const Home = () => {
  const [menuOpen, setMenuOpen] = useState(false);
  const [formData, setFormData] = useState({ name: '', email: '', message: '' });

  // appel du hook en mode contrôlé : il retourne la fonction toggleMenu
  const toggleMenu = useTemplateInteractions(menuOpen, setMenuOpen);

  // wrappers pour utiliser les helpers importés
  const onInputChange = (e) => handleInputChange(e, setFormData);
  const onSubmit = (e) =>
    handleSubmit(e, setFormData, {
      getFormValues: () => formData,
      onSubmit: (values) => {
        console.log('Form submitted (via helper onSubmit):', values);
      },
    });

  // initialisation de ScrollReveal via revealSections() exporté
  useEffect(() => {
    const sr = revealSections();
    return () => {
      try {
        if (sr && typeof sr.destroy === 'function') sr.destroy();
        else if (sr && typeof sr.clean === 'function') {
          sr.clean('.hero-content');
          sr.clean('.itineraire-card, .itineraire-grid > *');
          sr.clean('.contact-section, .partners-section, .future-section');
        }
      } catch (err) {
        // ignore cleanup errors
      }
    };
  }, []);

  return (
    <div className="home-container">
      <section className="hero-section">
        <div className="hero-header">
          <div className="logo-title">
            <img src="/logo.png" alt="Logo" className="logo" />
            <h1 className="site-title">Kamper Trip Planner</h1>
          </div>
          <button className="menu-button" onClick={toggleMenu}>☰</button>
        </div>

        <Menu isOpen={menuOpen} />

        <div className="hero-content">
          <h2>Des courbes et des itinéraires pour les mordus</h2>
          <p className="slogan">slogan</p>
        </div>

        <button className="cta-button">C’est ici que vos idées prennent vie</button>
      </section>

      <section className="itineraire-section">
        <h2>Consultez nos itinéraires pré-construits</h2>
        <div className="itineraire-grid">
          {[...Array(6)].map((_, i) => (
            <ItineraireCard key={i} index={i} />
          ))}
        </div>
      </section>

      <section className="future-section">Section future 1</section>
      <section className="future-section">Section future 2</section>
      <section className="future-section">Section future 3</section>

      <section className="contact-section">
        <h2>Contactez-nous</h2>
        <form onSubmit={onSubmit}>
          <input type="text" name="name" placeholder="Nom" value={formData.name} onChange={onInputChange} required />
          <input type="email" name="email" placeholder="Email" value={formData.email} onChange={onInputChange} required />
          <textarea name="message" placeholder="Message" value={formData.message} onChange={onInputChange} required />
          <button type="submit">Envoyer</button>
        </form>
      </section>

      <section className="partners-section">
        <h2>Nos partenaires</h2>
        <div className="partners-logos">
          <img src="/partner1.png" alt="Partenaire 1" />
          <img src="/partner2.png" alt="Partenaire 2" />
          <img src="/partner3.png" alt="Partenaire 3" />
        </div>
      </section>

      <footer className="footer">
        <p>&copy; 2025 Kamper Trip Planner. Tous droits réservés.</p>
      </footer>
    </div>
  );
};

export default Home;