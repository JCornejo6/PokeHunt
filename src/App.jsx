import { useEffect, useRef, useState } from 'react';
import './App.css';
import Guessing from './Guessing.jsx';
import Pokedex from './Dex.jsx';

import song1 from './assets/1.mp3';
import song2 from './assets/2.mp3';
import song3 from './assets/3.mp3';
import song4 from './assets/4.mp3';
import song5 from './assets/5.mp3';
import song6 from './assets/6.mp3';
import song7 from './assets/7.mp3';
import song8 from './assets/8.mp3';
import song9 from './assets/9.mp3';
import song10 from './assets/10.mp3';
import titleSong from './assets/pokemon.mp3';
import startButtonSound from './assets/whos that.mp3';

// How long the fade to black lasts when switching screens
const FADE_TRANSITION_MS = 1000;

//save and mute setting in localStorage
const SAVE_DATA_STORAGE_KEY = 'pokeHuntSave';
const MUTE_SETTING_STORAGE_KEY = 'pokeHuntMuted';

//game songs
const GAME_SONGS = [
  song1,
  song2,
  song3,
  song4,
  song5,
  song6,
  song7,
  song8,
  song9,
  song10
];

function App() {
  const [isGameScreenShown, setIsGameScreenShown] = useState(false);
  const [isFadeTransitionActive, setIsFadeTransitionActive] = useState(false);
  const [saveMessage, setSaveMessage] = useState('');
  const [isOptionsOpen, setIsOptionsOpen] = useState(false);
  const [isStartMenuOpen, setIsStartMenuOpen] = useState(false);
  const [pokedexOpen, setPokedexOpen] = useState(false);
  const [currentSongIndex, setCurrentSongIndex] = useState(0);

  const [isMuted, setIsMuted] = useState(() => {
    try {
      return localStorage.getItem(MUTE_SETTING_STORAGE_KEY) === "true";
    } catch {
      return false;
    }
  });

  const [caughtPokemon, setCaughtPokemon] = useState(() => {
    try {
      const savedPokemon = localStorage.getItem(SAVE_DATA_STORAGE_KEY);
      return savedPokemon ? JSON.parse(savedPokemon) : [];
    } catch {
      return [];
    }
  });

  const musicRef = useRef(null);

  // Play the title song or current song when screen changes
  useEffect(() => {
    if (!isMuted && musicRef.current) {
      musicRef.current.play().catch(() => {
        // The browser may block audio until the user interacts with the page
      });
    }
  }, [isGameScreenShown, currentSongIndex, isMuted]);

  function addCaughtPokemon(pokemon) {
    setCaughtPokemon((previous) => {
      if (previous.some((caught) => caught.id === pokemon.id)) {
        return previous;
      }

      return [...previous, pokemon];
    });
  }

  function showSaveMessage(message) {
    setSaveMessage(message);

    setTimeout(() => {
      setSaveMessage('');
    }, 2000);
  }

  function saveGame() {
    try {
      localStorage.setItem(
        SAVE_DATA_STORAGE_KEY,
        JSON.stringify(caughtPokemon)
      );
      showSaveMessage("Game Saved!");
    } catch {
      showSaveMessage("Could not save game.");
    }
  }

  function resetSaveData() {
    const confirmed = window.confirm(
      "Reset your save? This will remove all caught Pokémon."
    );

    if (!confirmed) {
      return;
    }

    try {
      localStorage.removeItem(SAVE_DATA_STORAGE_KEY);
      setCaughtPokemon([]);
      showSaveMessage("Save data reset!");
    } catch {
      showSaveMessage("Could not reset save data.");
    }
  }

  function toggleMute() {
    setIsMuted((wasMuted) => {
      const newMutedSetting = !wasMuted;

      try {
        localStorage.setItem(
          MUTE_SETTING_STORAGE_KEY,
          String(newMutedSetting)
        );
      } catch {
        // Mute still works until the page is closed if there is no storage
      }

      return newMutedSetting;
    });
  }

  function skipSong() {
    setCurrentSongIndex((previousIndex) => {
      return (previousIndex + 1) % GAME_SONGS.length;
    });
  }

  function handleSongEnded() {
    if (isGameScreenShown) {
      skipSong();
    }
  }

  function playStartButtonSound() {
    const startSound = new Audio(startButtonSound);

    startSound.play().catch(() => {
      // The browser might not play audio 
    });
  }

  function checkOpenPokedex() {
    setPokedexOpen(true);
    setIsStartMenuOpen(false);
  }

  function openOptions() {
    setIsOptionsOpen(true);
    setIsStartMenuOpen(false);
  }

  function closeOptions() {
    setIsOptionsOpen(false);
  }

  // Fade to black, swap to the game screen while it's black, then fade back in
  function fadeToGameScreen() {
    playStartButtonSound();

    // Start the title audio from clicking Start button , 
    // browsers may block audio until page is interacted with
    if (!isMuted && musicRef.current) {
      musicRef.current.play().catch(() => {});
    }

    setIsFadeTransitionActive(true);

    setTimeout(() => {
      setIsGameScreenShown(true);
      setIsFadeTransitionActive(false);
    }, FADE_TRANSITION_MS);
  }

  function toggleStartMenu() {
    setIsStartMenuOpen((wasStartMenuOpen) => !wasStartMenuOpen);
  }

  // Fade  black, close the menu/pokedex, show the title screen, then fade back in
  function fadeToTitleScreen() {
    setIsFadeTransitionActive(true);

    setTimeout(() => {
      setIsGameScreenShown(false);
      setIsStartMenuOpen(false);
      setIsOptionsOpen(false);
      setPokedexOpen(false);
      setIsFadeTransitionActive(false);
    }, FADE_TRANSITION_MS);
  }

  return (
    <div className="app">
      {/* Title song/game songs */}
      <audio
        ref={musicRef}
        src={isGameScreenShown ? GAME_SONGS[currentSongIndex] : titleSong}
        loop={!isGameScreenShown}
        muted={isMuted}
        onEnded={handleSongEnded}
      />

      {/* Title SCREEN */}
      {!isGameScreenShown && (
        <div className="startScreen">
          <h1 className="gameTitle">PokeHunt</h1>

          <button className="startButton" onClick={fadeToGameScreen}>
            
            Start
          </button>
        </div>
      )}

      {/* Game Screen */}
      {isGameScreenShown && (
        <div className="gameScreen">
          {/* Who's that Pokémon? guessing game */}
          <Guessing onCorrectGuess={addCaughtPokemon} />

          {/* Select */}
          <button className="gameControl selectButton">
            SELECT
          </button>

          {/* Start */}
          <button
            className="gameControl gameStartButton"
            onClick={toggleStartMenu}
          >
            START
          </button>

          {/* Start Menu */}
          {isStartMenuOpen && (
            <div className="pokemonMenu">
              <button onClick={checkOpenPokedex}>POKEDEX</button>
              <button onClick={saveGame}>Save</button>
              <button onClick={openOptions}>Options</button>

              <button
                className="returnButton"
                onClick={fadeToTitleScreen}
              >
                Return to Title Screen
              </button>
            </div>
          )}

          {/* Options */}
          {isOptionsOpen && (
            <div className="optionsBackdrop">
              <section className="optionsPanel">
                <h2>Options</h2>

                <p>Music: {isMuted ? "Muted" : "On"}</p>

                <button onClick={toggleMute}>
                  {isMuted ? "Unmute Music" : "Mute Music"}
                </button>

                <p>
                  Song: {currentSongIndex + 1} of {GAME_SONGS.length}
                </p>

                <button onClick={skipSong}>
                  Skip Song
                </button>

                <button
                  className="resetSaveButton"
                  onClick={resetSaveData}
                >
                  Reset Save
                </button>

                <button onClick={closeOptions}>
                  Back
                </button>

                {saveMessage && (
                  <p className="optionsSaveMessage">{saveMessage}</p>
                )}
              </section>
            </div>
          )}

          {/* Pokédex */}
          {pokedexOpen && (
            <Pokedex
              caughtPokemon={caughtPokemon}
              onClose={() => setPokedexOpen(false)}
            />
          )}

          {saveMessage && !isOptionsOpen && (
            <p className="saveMessage">{saveMessage}</p>
          )}
        </div>
      )}

      {/* TRANSITION */}
      <div
        className={`transition ${
          isFadeTransitionActive ? 'transitionActive' : ''
        }`}
      />
    </div>
  );
}

export default App;