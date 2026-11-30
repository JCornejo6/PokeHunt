import { useState } from 'react';
import './App.css';
import Guessing from './Guessing.jsx';
import Pokedex from "./Dex.jsx"

// How long the fade to black lasts when switching screens
const FADE_TRANSITION_MS = 1000;

// Where the save is kept in the browser's localStorage
const SAVE_DATA_STORAGE_KEY = "pokeHuntSave";

function App() {
  const [isGameScreenShown, setIsGameScreenShown] = useState(false);
  const [isFadeTransitionActive, setIsFadeTransitionActive] = useState(false);
  const [saveMessage,setSaveMessage] = useState("");

  /* open pokedex */ 
  const [caughtPokemon, setCaughtPokemon] = useState(()=>{
    try{
      const savedPokemon=localStorage.getItem(SAVE_DATA_STORAGE_KEY);
      return savedPokemon ? JSON.parse(savedPokemon) : [];
    } catch{
      return [];
    }
  });
  const [pokedexOpen, setPokedexOpen] = useState(false);

  // Whether the START menu is open
  const [isStartMenuOpen, setIsStartMenuOpen] = useState(false);

  function addCaughtPokemon(pokemon) {
    setCaughtPokemon((previous) => {
      if (previous.some((caught) => caught.id === pokemon.id)) {
        return previous;
      }

      return [...previous, pokemon];
    });
  }
//save game
  function saveGame(){
    try{
      localStorage.setItem(SAVE_DATA_STORAGE_KEY, JSON.stringify(caughtPokemon));
      setSaveMessage ("Game Saved!")

      setTimeout(() => {
        setSaveMessage("");
      }, 1000);
    } catch {
      setSaveMessage("Could not save game.");
    }
  }
    
  

  function checkOpenPokedex() {
    setPokedexOpen(true);
    setIsStartMenuOpen(false);
  }

  // Fade to black, swap to the game screen while it's black, then fade back in
  function fadeToGameScreen() {
    setIsFadeTransitionActive(true);

    setTimeout(function showGameScreenAndFadeIn() {
      setIsGameScreenShown(true);
      setIsFadeTransitionActive(false);
    }, FADE_TRANSITION_MS);
  }

  function toggleStartMenu() {
    setIsStartMenuOpen(function getFlippedMenuState(wasStartMenuOpen) {
      return !wasStartMenuOpen;
    });
  }

  // Fade to black, close the menu and pokedex, show the title screen, then fade back in
  function fadeToTitleScreen() {
    setIsFadeTransitionActive(true);

    setTimeout(function showTitleScreenAndFadeIn() {
      setIsGameScreenShown(false);
      setIsStartMenuOpen(false);
      setIsFadeTransitionActive(false);
      setPokedexOpen(false);
    }, FADE_TRANSITION_MS);
  }

  return (
    <div className="app">
      {/* Title SCREEN */}
      {!isGameScreenShown && (
        <div className="startScreen">
          <h1 className="gameTitle">PokeHunt</h1>

          <button className="startButton" onClick={fadeToGameScreen}>
            <span className="arrow">▶</span>
            Start
          </button>
        </div>
      )}

      {/*Game Screen*/}
      {isGameScreenShown && (
        <div className="gameScreen">
          {/*Whos that poke? guessing game*/}
          <Guessing onCorrectGuess={addCaughtPokemon} />

          {/*Select*/}
          <button className="gameControl selectButton">
            SELECT
          </button>

          {/*Start */}
          <button
            className="gameControl gameStartButton"
            onClick={toggleStartMenu}
          >
            START
          </button>

          {/*Start Menu*/}
          {isStartMenuOpen && (
            <div className="pokemonMenu">
              <button onClick={checkOpenPokedex}>
                POKEDEX
              </button>

              
              <button onClick={saveGame}>Save</button>
              <button>Options</button>

              <button
                className="returnButton"
                onClick={fadeToTitleScreen}
              >
                Return to Title Screen
              </button>
            </div>
          )}

          {/*pokedex*/}
          {pokedexOpen && (
            <Pokedex
              caughtPokemon={caughtPokemon}
              onClose={() => setPokedexOpen(false)}
            />
          )}

          {saveMessage&&(
            <p className = "saveMessage">{saveMessage}</p>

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