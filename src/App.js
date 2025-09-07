import React, { useState, useEffect } from "react";
import "./App.css";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import axios from "axios";

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

// Landing Page Component
const LandingPage = ({ onGetStarted }) => {
  const [currentImage, setCurrentImage] = useState(0);
  
  const carouselImages = [
    "https://images.unsplash.com/photo-1542601425-2e2fe376fe56",
    "https://images.unsplash.com/photo-1700736009604-9401870e87ea",
    "https://images.unsplash.com/photo-1661949734732-7a845100959e",
    "https://images.unsplash.com/photo-1655146475456-7d0619a49058"
  ];

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentImage((prev) => (prev + 1) % carouselImages.length);
    }, 4000);
    return () => clearInterval(interval);
  }, [carouselImages.length]);

  return (
    <div className="landing-page">
      <div className="hero-section">
        <div className="hero-content">
          <div className="hero-text">
            <h1 className="hero-title">
              Create Stunning <span className="text-accent">Moodboards</span> with AI
            </h1>
            <p className="hero-subtitle">
              Transform your creative vision into beautiful, personalized moodboards. 
              Simply describe your mood, style, and preferences - our AI does the rest.
            </p>
            <div className="hero-features">
              <div className="feature-item">
                <div className="feature-icon">✨</div>
                <span>AI-Powered Generation</span>
              </div>
              <div className="feature-item">
                <div className="feature-icon">🎨</div>
                <span>Custom Styles & Colors</span>
              </div>
              <div className="feature-item">
                <div className="feature-icon">🚀</div>
                <span>Instant Results</span>
              </div>
            </div>
            <button 
              className="cta-button"
              onClick={onGetStarted}
            >
              <span>Create Your Moodboard</span>
              <div className="button-glow"></div>
            </button>
          </div>
          
          <div className="hero-visual">
            <div className="carousel-container">
              {carouselImages.map((image, index) => (
                <div 
                  key={index}
                  className={`carousel-slide ${index === currentImage ? 'active' : ''}`}
                >
                  <img 
                    src={image} 
                    alt={`Creative inspiration ${index + 1}`}
                    loading="lazy"
                  />
                  <div className="image-overlay"></div>
                </div>
              ))}
              <div className="carousel-dots">
                {carouselImages.map((_, index) => (
                  <button
                    key={index}
                    className={`dot ${index === currentImage ? 'active' : ''}`}
                    onClick={() => setCurrentImage(index)}
                  />
                ))}
              </div>
            </div>
            <div className="floating-orb"></div>
          </div>
        </div>
      </div>
    </div>
  );
};

// Moodboard Creation Form Component
const MoodboardCreator = ({ onBackToLanding }) => {
  const [formData, setFormData] = useState({
    title: "",
    mood: "",
    style: "",
    colors: [],
    elements: [],
    description: "",
    user_name: ""
  });
  
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedMoodboard, setGeneratedMoodboard] = useState(null);
  const [error, setError] = useState("");
  const [loadingStep, setLoadingStep] = useState("");

  const moodOptions = [
    { value: "energetic", label: "Energetic ⚡", color: "#FF6B35" },
    { value: "calm", label: "Calm 🌊", color: "#4ECDC4" },
    { value: "luxurious", label: "Luxurious ✨", color: "#FFD700" },
    { value: "minimalist", label: "Minimalist 🤍", color: "#E8E8E8" },
    { value: "vibrant", label: "Vibrant 🌈", color: "#FF69B4" },
    { value: "mysterious", label: "Mysterious 🌙", color: "#6A0572" }
  ];

  const styleOptions = [
    { value: "modern", label: "Modern", icon: "🏢" },
    { value: "vintage", label: "Vintage", icon: "📻" },
    { value: "bohemian", label: "Bohemian", icon: "🌸" },
    { value: "industrial", label: "Industrial", icon: "⚙️" },
    { value: "scandinavian", label: "Scandinavian", icon: "🏔️" },
    { value: "tropical", label: "Tropical", icon: "🌴" }
  ];

  const colorPalettes = [
    { name: "Ocean Blues", colors: ["#1E40AF", "#3B82F6", "#60A5FA", "#93C5FD"] },
    { name: "Sunset Warm", colors: ["#DC2626", "#F59E0B", "#FBBF24", "#FDE047"] },
    { name: "Forest Green", colors: ["#059669", "#10B981", "#34D399", "#6EE7B7"] },
    { name: "Purple Dream", colors: ["#7C3AED", "#8B5CF6", "#A78BFA", "#C4B5FD"] },
    { name: "Rose Garden", colors: ["#E11D48", "#F43F5E", "#FB7185", "#FDA4AF"] },
    { name: "Monochrome", colors: ["#1F2937", "#4B5563", "#9CA3AF", "#E5E7EB"] }
  ];

  const elementOptions = [
    "Typography", "Patterns", "Textures", "Photography", "Illustrations", 
    "Icons", "Shapes", "Gradients", "Nature", "Architecture", "Fashion", "Art"
  ];

  const handleInputChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    setError("");
  };

  const handleColorPaletteSelect = (palette) => {
    setFormData(prev => ({ ...prev, colors: palette.colors }));
  };

  const handleElementToggle = (element) => {
    setFormData(prev => ({
      ...prev,
      elements: prev.elements.includes(element)
        ? prev.elements.filter(e => e !== element)
        : [...prev.elements, element]
    }));
  };

  const validateForm = () => {
    if (!formData.title.trim()) return "Please enter a title for your moodboard";
    if (!formData.mood) return "Please select a mood";
    if (!formData.style) return "Please select a style";
    if (formData.colors.length === 0) return "Please select a color palette";
    if (formData.elements.length === 0) return "Please select at least one element";
    return null;
  };

  const generateMoodboard = async () => {
    const validationError = validateForm();
    if (validationError) {
      setError(validationError);
      return;
    }

    setIsGenerating(true);
    setError("");
    setGeneratedMoodboard(null);

    try {
      setLoadingStep("Preparing your moodboard...");
      
      const response = await axios.post(`${API}/moodboards`, formData);
      
      setLoadingStep("Generating AI artwork...");
      
      // Simulate additional loading steps for better UX
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      setLoadingStep("Applying final touches...");
      
      setGeneratedMoodboard(response.data);
      setLoadingStep("");
      
    } catch (err) {
      console.error("Error generating moodboard:", err);
      setError(err.response?.data?.detail || "Failed to generate moodboard. Please try again.");
      setLoadingStep("");
    } finally {
      setIsGenerating(false);
    }
  };

  const resetForm = () => {
    setFormData({
      title: "",
      mood: "",
      style: "",
      colors: [],
      elements: [],
      description: "",
      user_name: ""
    });
    setGeneratedMoodboard(null);
    setError("");
  };

  if (generatedMoodboard) {
    return (
      <div className="moodboard-result">
        <div className="result-container">
          <div className="result-header">
            <h1 className="result-title">Your Moodboard is Ready! ✨</h1>
            <p className="result-subtitle">"{generatedMoodboard.title}"</p>
          </div>
          
          <div className="generated-image-container">
            <img 
              src={`data:image/png;base64,${generatedMoodboard.image_base64}`}
              alt={generatedMoodboard.title}
              className="generated-image"
            />
            <div className="image-info">
              <div className="mood-badge" style={{backgroundColor: moodOptions.find(m => m.value === generatedMoodboard.mood)?.color}}>
                {generatedMoodboard.mood}
              </div>
              <div className="style-badge">
                {generatedMoodboard.style}
              </div>
            </div>
          </div>
          
          <div className="result-details">
            <div className="detail-section">
              <h3>Colors Used</h3>
              <div className="color-swatches">
                {generatedMoodboard.colors.map((color, index) => (
                  <div 
                    key={index} 
                    className="color-swatch" 
                    style={{backgroundColor: color}}
                    title={color}
                  ></div>
                ))}
              </div>
            </div>
            
            <div className="detail-section">
              <h3>Elements Included</h3>
              <div className="elements-list">
                {generatedMoodboard.elements.map((element, index) => (
                  <span key={index} className="element-tag">{element}</span>
                ))}
              </div>
            </div>
          </div>
          
          <div className="result-actions">
            <button className="action-button primary" onClick={resetForm}>
              Create Another Moodboard
            </button>
            <button className="action-button secondary" onClick={onBackToLanding}>
              Back to Home
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="moodboard-creator">
      <div className="creator-container">
        <div className="creator-header">
          <button className="back-button" onClick={onBackToLanding}>
            ← Back
          </button>
          <h1 className="creator-title">Create Your Moodboard</h1>
          <p className="creator-subtitle">Tell us about your vision, and we'll bring it to life</p>
        </div>

        {isGenerating && (
          <div className="loading-overlay">
            <div className="loading-content">
              <div className="loading-spinner"></div>
              <h3>Creating Your Moodboard</h3>
              <p>{loadingStep}</p>
              <div className="loading-progress">
                <div className="progress-bar"></div>
              </div>
            </div>
          </div>
        )}

        <form className="creator-form">
          {error && (
            <div className="error-message">
              <span className="error-icon">⚠️</span>
              {error}
            </div>
          )}

          {/* Title and User Name */}
          <div className="form-section">
            <div className="input-group">
              <label htmlFor="title">Moodboard Title *</label>
              <input
                id="title"
                type="text"
                value={formData.title}
                onChange={(e) => handleInputChange("title", e.target.value)}
                placeholder="e.g., Cozy Living Room, Summer Campaign, Wedding Inspiration"
                className="text-input"
              />
            </div>
            
            <div className="input-group">
              <label htmlFor="user_name">Your Name (Optional)</label>
              <input
                id="user_name"
                type="text"
                value={formData.user_name}
                onChange={(e) => handleInputChange("user_name", e.target.value)}
                placeholder="Enter your name"
                className="text-input"
              />
            </div>
          </div>

          {/* Mood Selection */}
          <div className="form-section">
            <label>Choose Your Mood *</label>
            <div className="mood-grid">
              {moodOptions.map((mood) => (
                <button
                  key={mood.value}
                  type="button"
                  className={`mood-option ${formData.mood === mood.value ? 'selected' : ''}`}
                  onClick={() => handleInputChange("mood", mood.value)}
                  style={{'--mood-color': mood.color}}
                >
                  {mood.label}
                </button>
              ))}
            </div>
          </div>

          {/* Style Selection */}
          <div className="form-section">
            <label>Select Style *</label>
            <div className="style-grid">
              {styleOptions.map((style) => (
                <button
                  key={style.value}
                  type="button"
                  className={`style-option ${formData.style === style.value ? 'selected' : ''}`}
                  onClick={() => handleInputChange("style", style.value)}
                >
                  <span className="style-icon">{style.icon}</span>
                  <span>{style.label}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Color Palette */}
          <div className="form-section">
            <label>Choose Color Palette *</label>
            <div className="palette-grid">
              {colorPalettes.map((palette) => (
                <button
                  key={palette.name}
                  type="button"
                  className={`palette-option ${
                    JSON.stringify(formData.colors) === JSON.stringify(palette.colors) ? 'selected' : ''
                  }`}
                  onClick={() => handleColorPaletteSelect(palette)}
                >
                  <div className="palette-colors">
                    {palette.colors.map((color, index) => (
                      <div key={index} className="palette-color" style={{backgroundColor: color}}></div>
                    ))}
                  </div>
                  <span className="palette-name">{palette.name}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Elements Selection */}
          <div className="form-section">
            <label>Moodai*</label>
            <div className="elements-grid">
              {elementOptions.map((element) => (
                <button
                  key={element}
                  type="button"
                  className={`element-option ${formData.elements.includes(element) ? 'selected' : ''}`}
                  onClick={() => handleElementToggle(element)}
                >
                  {element}
                </button>
              ))}
            </div>
          </div>

          {/* Description */}
          <div className="form-section">
            <div className="input-group">
              <label htmlFor="description">Additional Description (Optional)</label>
              <textarea
                id="description"
                value={formData.description}
                onChange={(e) => handleInputChange("description", e.target.value)}
                placeholder="Any specific requirements, themes, or inspirations..."
                className="text-area"
                rows={3}
              />
            </div>
          </div>

          {/* Generate Button */}
          <div className="form-actions">
            <button
              type="button"
              onClick={generateMoodboard}
              disabled={isGenerating}
              className="generate-button"
            >
              <span>Generate Moodboard</span>
              <div className="button-glow"></div>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

// Main App Component
function App() {
  const [currentView, setCurrentView] = useState("landing");

  const handleGetStarted = () => {
    setCurrentView("creator");
  };

  const handleBackToLanding = () => {
    setCurrentView("landing");
  };

  return (
    <div className="App">
      <BrowserRouter>
        <Routes>
          <Route path="/" element={
            currentView === "landing" ? (
              <LandingPage onGetStarted={handleGetStarted} />
            ) : (
              <MoodboardCreator onBackToLanding={handleBackToLanding} />
            )
          } />
        </Routes>
      </BrowserRouter>
    </div>
  );
}

export default App;