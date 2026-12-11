"use client";

import Image from "next/image";
import { useEffect, useMemo, useState } from "react";
import AudioPlayer from "./components/audio-player";
import Modal from "./components/modal";
import MapboxMap from "./mapbox-map";
import {
  distanceInMeters,
  familySpecies,
  getSpeciesStops,
  glossaryData,
  treeFamilies,
  type Coordinate,
  type GlossaryKey,
} from "./tree-data";

const introductoryTracks = [
  { title: "Introduction 1", audio: "/audio/audio-intro_1.mp3" },
  { title: "Introduction 2", audio: "/audio/audio-intro_2.mp3" },
  { title: "Walk orientation", audio: "/audio/audio-walk-orientation.mp3" },
];

const annotationGuideTracks = [
  { title: "Introduction", audio: "/audio/audio-annotation-guide_1_intro.mp3" },
  { title: "Habit", audio: "/audio/audio-annotation-guide_2_habit.mp3" },
  { title: "Leaf", audio: "/audio/audio-annotation-guide_3_leaf.mp3" },
  { title: "Bark", audio: "/audio/audio-annotation-guide_4_bark.mp3" },
  { title: "Fruit", audio: "/audio/audio-annotation-guide_5_fruit.mp3" },
  { title: "Outro", audio: "/audio/audio-annotation-guide_6_outro.mp3" },
];

function clueImageUrls(scientificName: string) {
  const count = scientificName === "Fagus grandifolia" ? 3 : 2;
  return Array.from({ length: count }, (_, index) =>
    encodeURI(
      `/images/clue-illustrations/${scientificName}_0${index + 1}.jpg`,
    ),
  );
}

function glossaryImagePath(
  featureKey: GlossaryKey,
  tabName: string,
  term: string,
) {
  const folderKey = featureKey.replace(/([A-Z])/g, "-$1").toLowerCase();
  const tabFolder = tabName.toLowerCase().replace(/ /g, "-");
  const termName = term.toLowerCase().replace(/ /g, "-");
  return encodeURI(
    `/images/visual-glossary/${folderKey}/${tabFolder}/${termName}.png`,
  );
}

function formatDistance(meters: number) {
  return meters < 1000
    ? `${Math.round(meters)} m`
    : `${(meters / 1000).toFixed(1)} km`;
}

export default function WalkExperience() {
  const [location, setLocation] = useState<Coordinate | null>(null);
  const [isLocating, setIsLocating] = useState(true);
  const [locationMessage, setLocationMessage] = useState("");
  const [startupOpen, setStartupOpen] = useState(true);
  const [annotationOpen, setAnnotationOpen] = useState(false);
  const [annotationOpenedFromMenu, setAnnotationOpenedFromMenu] = useState(false);
  const [familyOpen, setFamilyOpen] = useState(false);
  const [walkOpen, setWalkOpen] = useState(false);
  const [glossaryOpen, setGlossaryOpen] = useState(false);
  const [featureOpen, setFeatureOpen] = useState(false);
  const [featureKey, setFeatureKey] = useState<GlossaryKey>("leaf");
  const [featureTab, setFeatureTab] = useState("");
  const [lightboxImage, setLightboxImage] = useState<{
    src: string;
    label: string;
  } | null>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [selectedFamilyName, setSelectedFamilyName] = useState("Betulaceae");
  const [selectedSpecies, setSelectedSpecies] = useState("");
  const [inventoryFeatures, setInventoryFeatures] = useState<readonly unknown[]>([]);
  const [inventoryReady, setInventoryReady] = useState(false);
  const [selectedTreeId, setSelectedTreeId] = useState("");
  const [treeModalOpen, setTreeModalOpen] = useState(false);
  const [notesVisible, setNotesVisible] = useState(false);
  const [visitedTreeIds, setVisitedTreeIds] = useState<string[]>([]);
  const [message, setMessage] = useState("");

  const selectedFamily = treeFamilies.find(
    (family) => family.scientificName === selectedFamilyName,
  );
  const selectedFamilySpecies = familySpecies[selectedFamilyName] ?? [];
  const searchResults = useMemo(
    () =>
      selectedSpecies && location
        ? getSpeciesStops(inventoryFeatures, location, selectedSpecies)
        : [],
    [inventoryFeatures, location, selectedSpecies],
  );
  const selectedTree =
    searchResults.find((tree) => tree.id === selectedTreeId) ??
    searchResults[0];
  const feature = glossaryData[featureKey];
  const activeFeatureTab = featureTab || feature.tabs[0];

  useEffect(() => {
    if (!navigator.geolocation) {
      queueMicrotask(() => {
        setMessage("Location services are not available in this browser.");
        setIsLocating(false);
      });
      return;
    }

    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        setLocation([coords.longitude, coords.latitude]);
        setLocationMessage("Using your current location.");
        setIsLocating(false);
      },
      (error) => {
        setMessage(`Could not get your location: ${error.message}`);
        setIsLocating(false);
      },
      { enableHighAccuracy: true, timeout: 10_000 },
    );
  }, []);

  function handleInventoryChange(features: readonly unknown[]) {
    setInventoryFeatures(features);
    setInventoryReady(true);
  }

  function locateMe() {
    setMessage("");
    setLocationMessage("");

    if (!navigator.geolocation) {
      setMessage("Location services are not available in this browser.");
      return;
    }

    setIsLocating(true);
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        setLocation([coords.longitude, coords.latitude]);
        setInventoryReady(false);
        setLocationMessage("Using your current location.");
        setIsLocating(false);
      },
      (error) => {
        setMessage(`Could not get your location: ${error.message}`);
        setIsLocating(false);
      },
      { enableHighAccuracy: true, timeout: 10_000 },
    );
  }

  function selectFamily(scientificName: string) {
    setSelectedFamilyName(scientificName);
    setSelectedSpecies("");
    setSelectedTreeId("");
    setInventoryFeatures([]);
    setInventoryReady(false);
    setFamilyOpen(false);
    setWalkOpen(true);
  }

  function selectSpecies(scientificName: string) {
    setSelectedSpecies(scientificName);
    setSelectedTreeId("");
    setInventoryFeatures([]);
    setInventoryReady(false);
    setWalkOpen(false);
    setTreeModalOpen(false);
    setNotesVisible(false);
    setMessage("");
  }

  function openTree(treeId: string) {
    setSelectedTreeId(treeId);
    setNotesVisible(false);
    setTreeModalOpen(true);
  }

  function finishObservation() {
    if (!selectedTree || visitedTreeIds.includes(selectedTree.id)) return;

    const nextVisited = [...visitedTreeIds, selectedTree.id];
    setVisitedTreeIds(nextVisited);
    if (searchResults.every((tree) => nextVisited.includes(tree.id))) {
      setMessage("Walk complete! You have observed all trees.");
    }
  }

  function compareNotes() {
    setNotesVisible(true);
  }

  function openAnnotationFromMenu() {
    setMenuOpen(false);
    setAnnotationOpenedFromMenu(true);
    setAnnotationOpen(true);
  }

  function continueFromAnnotation() {
    setAnnotationOpen(false);
    if (annotationOpenedFromMenu) {
      setAnnotationOpenedFromMenu(false);
      return;
    }
    setFamilyOpen(true);
  }

  function closeAnnotation() {
    setAnnotationOpen(false);
    if (!annotationOpenedFromMenu) {
      setFamilyOpen(true);
    } else {
      setAnnotationOpenedFromMenu(false);
    }
  }

  function openFeature(key: GlossaryKey) {
    setFeatureKey(key);
    setFeatureTab(glossaryData[key].tabs[0]);
    setGlossaryOpen(false);
    setFeatureOpen(true);
  }

  function openFamilyFromMenu() {
    setMenuOpen(false);
    setFamilyOpen(true);
  }

  function openGlossaryFromMenu() {
    setMenuOpen(false);
    setGlossaryOpen(true);
  }

  return (
    <main className="experience">
      <header className="topbar">
        <div className="brand" aria-label="Mosa Memo">
          <span className="brand-mark" aria-hidden="true">✳</span>
          <span>mosa memo</span>
        </div>
        <div className="topbar-actions">
          <button
            className="quiet-button"
            type="button"
            onClick={locateMe}
            disabled={isLocating}
          >
            {isLocating ? "Finding you…" : "◎ Use my location"}
          </button>
          <button
            className="mosa-avatar"
            type="button"
            aria-expanded={menuOpen}
            aria-label="Open Mosa menu"
            onClick={() => setMenuOpen((open) => !open)}
          >
            <Image
              src="/images/identity/Mosa.png"
              alt=""
              fill
              sizes="44px"
              priority
            />
          </button>
          {menuOpen && (
            <div className="mosa-menu" role="menu">
              <button type="button" role="menuitem" onClick={openGlossaryFromMenu}>
                Visual Glossary
              </button>
              <button type="button" role="menuitem" onClick={openAnnotationFromMenu}>
                Annotation Guide
              </button>
              <button type="button" role="menuitem" onClick={openFamilyFromMenu}>
                Tree Selection
              </button>
            </div>
          )}
        </div>
      </header>

      <div className="experience-shell">
        <section className="intro">
          <div className="eyebrow">
            <span className="eyebrow-dot" />
            A little nature, close to home
          </div>
          <h1>Take the long way to a tree.</h1>
          <p>
            Choose an unlocked family, listen to Mosa, and search for a nearby
            specimen within three miles.
          </p>
        </section>

        <section className="map-card" aria-label="Tree walk map">
          <div className="map-heading">
            <div>
              <strong>
                {selectedSpecies
                  ? `${selectedSpecies} nearby`
                  : selectedFamily?.commonName ?? "Tree walk"}
              </strong>
              <span>
                {selectedSpecies
                  ? `${searchResults.length} specimen${searchResults.length === 1 ? "" : "s"} within 3 miles`
                  : "Choose a family and species to begin"}
              </span>
            </div>
            <span className="demo-tag">Mapbox</span>
          </div>
          <MapboxMap
            location={location}
            trees={searchResults}
            selectedTreeId={selectedTreeId}
            visitedTreeIds={visitedTreeIds}
            queryKey={selectedSpecies}
            onTreeSelect={openTree}
            onInventoryChange={handleInventoryChange}
          />
        </section>

        <aside className="walk-panel" aria-label="Tree walk details">
          <div className="section-heading">
            <h2>Tree selection</h2>
            <span className="family-tag">
              {treeFamilies.filter((family) => family.isUnlocked).length} families open
            </span>
          </div>
          <p className="panel-copy">
            {selectedFamily
              ? `${selectedFamily.commonName} (${selectedFamily.scientificName})`
              : "Choose a family to begin."}
          </p>

          <button
            className="secondary-button full-width"
            type="button"
            onClick={() => setFamilyOpen(true)}
          >
            Change tree family
          </button>

          <div className="species-list" aria-label="Species search results">
            {selectedSpecies && !inventoryReady ? (
              <p className="status-message">Searching the NYC tree inventory…</p>
            ) : selectedSpecies && searchResults.length === 0 ? (
              <p className="status-message">
                No {selectedSpecies} trees were found within 3 miles.
              </p>
            ) : (
              searchResults.map((tree, index) => (
                <button
                  className={`tree-row ${selectedTree?.id === tree.id ? "selected" : ""}`}
                  key={tree.id}
                  type="button"
                  onClick={() => openTree(tree.id)}
                >
                  <span className="tree-number">{index + 1}</span>
                  <span className="tree-row-copy">
                    <strong>{tree.commonName}</strong>
                    <em>{tree.scientificName}</em>
                  </span>
                  <span className="tree-distance">
                    {location
                      ? formatDistance(distanceInMeters(location, tree.coordinate))
                      : "Locating…"}
                  </span>
                </button>
              ))
            )}
          </div>

          {message && (
            <p className="status-message" role="status">{message}</p>
          )}
          {locationMessage && !message && (
            <p className="status-message" role="status">{locationMessage}</p>
          )}

          {selectedTree && (
            <section className="tree-details" aria-live="polite">
              <p className="eyebrow">A closer look</p>
              <h3 className="details-title">{selectedTree.commonName}</h3>
              <p className="details-species">{selectedTree.scientificName}</p>
              <dl className="details-notes">
                <div><dt>Habit</dt><dd>{selectedTree.habit}</dd></div>
                <div><dt>Size</dt><dd>{selectedTree.size}</dd></div>
                <div><dt>Bark</dt><dd>{selectedTree.bark}</dd></div>
                <div><dt>Leaf</dt><dd>{selectedTree.leaf}</dd></div>
              </dl>
            </section>
          )}
        </aside>
      </div>

      <Modal
        isOpen={startupOpen}
        title="Welcome"
        onClose={() => setStartupOpen(false)}
        closeOnBackdrop={false}
        showClose={false}
        className="startup-modal"
        footer={
          <button
            className="primary-button"
            type="button"
            onClick={() => {
              setStartupOpen(false);
              setFamilyOpen(true);
            }}
          >
            Skip to tree selection
          </button>
        }
      >
        {startupOpen && (
          <>
            <section className="startup-section">
              <h3>Introduction</h3>
              {introductoryTracks.map((track) => (
                <div className="audio-track" key={track.audio}>
                  <h4>{track.title}</h4>
                  <AudioPlayer src={track.audio} label={track.title} />
                </div>
              ))}
            </section>
            <section className="startup-section">
              <h3>Annotation guide</h3>
              <p>Learn how to observe tree features with the step-by-step guide.</p>
              <button
                className="secondary-button"
                type="button"
                onClick={() => {
                  setStartupOpen(false);
                  setAnnotationOpenedFromMenu(false);
                  setAnnotationOpen(true);
                }}
              >
                Open annotation guide
              </button>
            </section>
          </>
        )}
      </Modal>

      <Modal
        isOpen={annotationOpen}
        title="Tree observation tutorials"
        onClose={closeAnnotation}
        className="annotation-modal"
        footer={
          <button
            className="primary-button"
            type="button"
            onClick={continueFromAnnotation}
          >
            {annotationOpenedFromMenu ? "Close guide" : "Continue to tree selection"}
          </button>
        }
      >
        {annotationOpen &&
          annotationGuideTracks.map((track) => (
            <section className="audio-track" key={track.audio}>
              <h3>{track.title}</h3>
              <AudioPlayer src={track.audio} label={`${track.title} tutorial audio`} />
            </section>
          ))}
      </Modal>

      <Modal
        isOpen={familyOpen}
        title="Tree Families"
        onClose={() => setFamilyOpen(false)}
        className="family-modal"
      >
        <div className="family-grid">
          {treeFamilies.map((family) => (
            <button
              className={`family-profile ${family.isUnlocked ? "unlocked" : "locked"}`}
              type="button"
              key={family.scientificName}
              disabled={!family.isUnlocked}
              onClick={() => selectFamily(family.scientificName)}
            >
              <span className="family-profile-mark" aria-hidden="true">
                <Image
                  src={
                    family.isUnlocked
                      ? `/images/family-icons/${family.scientificName}.svg`
                      : "/images/other-icons/question-mark_blue.svg"
                  }
                  alt=""
                  fill
                  sizes="44px"
                />
              </span>
              <strong>{family.commonName}</strong>
              <em>{family.scientificName}</em>
            </button>
          ))}
        </div>
      </Modal>

      <Modal
        isOpen={walkOpen}
        title={`${selectedFamily?.commonName ?? "Family"} (${selectedFamilyName}) Walk`}
        onClose={() => setWalkOpen(false)}
        className="walk-modal"
      >
        {walkOpen && (
          <>
            <AudioPlayer
              key={`/audio/audio-intro-${selectedFamilyName}.mp3`}
              src={`/audio/audio-intro-${selectedFamilyName}.mp3`}
              label={`${selectedFamilyName} family introduction`}
            />
            <ol className="species-options">
              {selectedFamilySpecies.map((species) => (
                <li key={species.scientificName}>
                  <button
                    className="species-option"
                    type="button"
                    onClick={() => selectSpecies(species.scientificName)}
                  >
                    <strong>{species.commonName}</strong>
                    <em>{species.scientificName}</em>
                  </button>
                </li>
              ))}
            </ol>
          </>
        )}
      </Modal>

      <Modal
        isOpen={treeModalOpen}
        title={
          selectedTree
            ? `${selectedTree.commonName} (${selectedTree.scientificName})`
            : "Tree"
        }
        onClose={() => setTreeModalOpen(false)}
        className="tree-modal"
      >
        {treeModalOpen && selectedTree && (
          <>
            <AudioPlayer
              key={`/audio/audio-${selectedTree.scientificName}.mp3`}
              src={`/audio/audio-${selectedTree.scientificName}.mp3`}
              label={`${selectedTree.commonName} audio`}
            />
            <div className="clue-images">
              {clueImageUrls(selectedTree.scientificName).map((src, index) => (
                <div className="clue-image" key={src}>
                  <Image
                    src={src}
                    alt={`Clue ${index + 1} illustration for ${selectedTree.commonName}`}
                    fill
                    sizes="(max-width: 560px) 100vw, 240px"
                  />
                </div>
              ))}
            </div>
            <div className="tree-modal-actions">
              <button
                className="primary-button"
                type="button"
                onClick={finishObservation}
                disabled={visitedTreeIds.includes(selectedTree.id)}
              >
                {visitedTreeIds.includes(selectedTree.id)
                  ? "Observation finished"
                  : "Finish observing"}
              </button>
              <button
                className="secondary-button"
                type="button"
                onClick={compareNotes}
              >
                Compare notes
              </button>
            </div>
            {notesVisible && (
              <dl className="comparison-notes">
                <div><dt>Habit</dt><dd>{selectedTree.habit}</dd></div>
                <div><dt>Size</dt><dd>{selectedTree.size}</dd></div>
                <div><dt>Bark</dt><dd>{selectedTree.bark}</dd></div>
                <div><dt>Leaf</dt><dd>{selectedTree.leaf}</dd></div>
                <div><dt>Fruit</dt><dd>{selectedTree.fruit}</dd></div>
              </dl>
            )}
          </>
        )}
      </Modal>

      <Modal
        isOpen={glossaryOpen}
        title="Visual Glossary"
        onClose={() => setGlossaryOpen(false)}
        className="glossary-modal"
      >
        <div className="glossary-grid">
          {(Object.keys(glossaryData) as GlossaryKey[]).map((key) => (
            <button
              className="feature-card"
              type="button"
              key={key}
              onClick={() => openFeature(key)}
            >
              {glossaryData[key].label}
            </button>
          ))}
        </div>
      </Modal>

      <Modal
        isOpen={featureOpen}
        title={feature.label}
        onClose={() => setFeatureOpen(false)}
        className="feature-modal"
      >
        {featureOpen && (
          <>
            <div className="tab-bar" role="tablist">
              {feature.tabs.map((tab) => (
                <button
                  className={`tab ${activeFeatureTab === tab ? "active" : ""}`}
                  type="button"
                  role="tab"
                  aria-selected={activeFeatureTab === tab}
                  key={tab}
                  onClick={() => setFeatureTab(tab)}
                >
                  {tab}
                </button>
              ))}
            </div>
            <div className="glossary-term-grid">
              {feature.content[activeFeatureTab].map((term) => {
                const src = glossaryImagePath(featureKey, activeFeatureTab, term);
                return (
                  <button
                    className="glossary-term"
                    type="button"
                    key={term}
                    onClick={() => setLightboxImage({ src, label: term })}
                  >
                    <span className="glossary-image">
                      <Image
                        src={src}
                        alt={term}
                        fill
                        sizes="(max-width: 560px) 100vw, 240px"
                      />
                    </span>
                    <span>{term}</span>
                  </button>
                );
              })}
            </div>
          </>
        )}
      </Modal>

      <Modal
        isOpen={Boolean(lightboxImage)}
        title={lightboxImage?.label ?? "Glossary image"}
        onClose={() => setLightboxImage(null)}
        className="glossary-lightbox"
      >
        {lightboxImage && (
          <div className="glossary-lightbox-image">
            <Image
              src={lightboxImage.src}
              alt={lightboxImage.label}
              fill
              sizes="min(90vw, 760px)"
              priority
            />
          </div>
        )}
      </Modal>
    </main>
  );
}
