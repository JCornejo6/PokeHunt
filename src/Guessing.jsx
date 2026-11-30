import { useEffect, useRef, useState } from 'react';
import { fetchRandomPokemon, formatPokemonName, isCorrectGuess } from './pokeApi.js';

const MAX_GUESSES_PER_POKEMON = 3;

// Every value roundStatus can hold
const ROUND_STATUS = {
  GUESSING: "guessing",            // silhouette shown, player still has guesses left
  WRONG_GUESS: "wrong",            // last guess was wrong, player still has guesses left
  CORRECT_GUESS: "correct",        // player guessed it, answer revealed
  OUT_OF_GUESSES: "outOfGuesses",  // player used every guess, answer revealed
  SKIPPED: "skipped"               // player pressed Skip, answer revealed
};

function Guessing({ onCorrectGuess }) {
  const [roundNumber, setRoundNumber] = useState(0);
  const [currentPokemon, setCurrentPokemon] = useState(null);
  const [isLoadingPokemon, setIsLoadingPokemon] = useState(true);
  const [pokemonLoadErrorMessage, setPokemonLoadErrorMessage] = useState(null);
  const [guessInputText, setGuessInputText] = useState("");
  const [roundStatus, setRoundStatus] = useState(ROUND_STATUS.GUESSING);
  const [wrongGuessCount, setWrongGuessCount] = useState(0);
  const guessInputRef = useRef(null);

  // Every time the round number changes, fetch a new random pokemon
  useEffect(function loadRandomPokemonForRound() {
    const pokemonRequestAbortController = new AbortController();

    fetchRandomPokemon(pokemonRequestAbortController.signal)
      .then(function showLoadedPokemon(randomPokemon) {
        setCurrentPokemon(randomPokemon);
        setIsLoadingPokemon(false);
      })
      .catch(function showPokemonLoadError(fetchError) {
        // The request was cancelled on purpose because a newer round started
        if (fetchError.name === "AbortError") {
          return;
        }
        setPokemonLoadErrorMessage("Couldn't reach PokeAPI. Try again.");
        setIsLoadingPokemon(false);
      });

    // Runs when the round changes again before this request finishes
    return function cancelPokemonRequest() {
      pokemonRequestAbortController.abort();
    };
  }, [roundNumber]);

  // Put the cursor back in the textbox once the new pokemon is ready
  useEffect(function focusGuessInputAfterLoading() {
    if (!isLoadingPokemon && guessInputRef.current) {
      guessInputRef.current.focus();
    }
  }, [isLoadingPokemon]);

  const isAnswerRevealed =
    roundStatus === ROUND_STATUS.CORRECT_GUESS ||
    roundStatus === ROUND_STATUS.OUT_OF_GUESSES ||
    roundStatus === ROUND_STATUS.SKIPPED;
  const remainingGuessCount = MAX_GUESSES_PER_POKEMON - wrongGuessCount;
  const areGuessControlsDisabled = isLoadingPokemon || pokemonLoadErrorMessage !== null;

  // Clear the old round, then bump the round number so the effect fetches a new pokemon
  function clearRoundAndLoadNextPokemon() {
    setIsLoadingPokemon(true);
    setPokemonLoadErrorMessage(null);
    setCurrentPokemon(null);
    setGuessInputText("");
    setRoundStatus(ROUND_STATUS.GUESSING);
    setWrongGuessCount(0);
    setRoundNumber(function getNextRoundNumber(previousRoundNumber) {
      return previousRoundNumber + 1;
    });
  }

  function revealCorrectGuessAndAddToPokedex() {
    setRoundStatus(ROUND_STATUS.CORRECT_GUESS);
    onCorrectGuess(currentPokemon);
  }

  // Count the miss, and reveal the answer if that was the last guess
  function recordWrongGuess() {
    const updatedWrongGuessCount = wrongGuessCount + 1;
    setWrongGuessCount(updatedWrongGuessCount);

    if (updatedWrongGuessCount >= MAX_GUESSES_PER_POKEMON) {
      setRoundStatus(ROUND_STATUS.OUT_OF_GUESSES);
    } else {
      setRoundStatus(ROUND_STATUS.WRONG_GUESS);
      // Highlight the wrong guess so typing the next one replaces it
      guessInputRef.current.select();
    }
  }

  function checkPlayerGuess() {
    if (!currentPokemon || guessInputText.trim() === "") {
      return;
    }

    if (isCorrectGuess(guessInputText, currentPokemon)) {
      revealCorrectGuessAndAddToPokedex();
    } else {
      recordWrongGuess();
    }
  }

  // Enter / the Guess button checks the guess; once the answer is shown it moves to the next pokemon
  function handleGuessFormSubmit(submitEvent) {
    submitEvent.preventDefault();

    if (isAnswerRevealed) {
      clearRoundAndLoadNextPokemon();
    } else {
      checkPlayerGuess();
    }
  }

  function skipPokemonAndRevealAnswer() {
    setRoundStatus(ROUND_STATUS.SKIPPED);
  }

  function updateGuessInputText(changeEvent) {
    setGuessInputText(changeEvent.target.value);
  }

  // The line of text under the textbox, based on where the round is
  function getFeedbackMessage() {
    if (!currentPokemon) {
      return "";
    }

    const guessOrGuessesWord = remainingGuessCount === 1 ? "guess" : "guesses";
    const revealedPokemonName = formatPokemonName(currentPokemon.name);

    if (roundStatus === ROUND_STATUS.GUESSING) {
      return `${remainingGuessCount} ${guessOrGuessesWord} left`;
    } else if (roundStatus === ROUND_STATUS.WRONG_GUESS) {
      return `Not quite... ${remainingGuessCount} ${guessOrGuessesWord} left!`;
    } else if (roundStatus === ROUND_STATUS.CORRECT_GUESS) {
      return `Correct! It's ${revealedPokemonName}!`;
    } else if (roundStatus === ROUND_STATUS.OUT_OF_GUESSES) {
      return `Out of guesses! It was ${revealedPokemonName}!`;
    } else {
      return `It was ${revealedPokemonName}!`;
    }
  }

  return (
    <div className='guessingGame'>
      <h1 className='guessingTitle'>Who's That Pokemon?</h1>

      <div className='silhouetteBox'>
        {isLoadingPokemon && <p className='silhouetteStatus'>Loading...</p>}

        {pokemonLoadErrorMessage && (
          <div className='silhouetteStatus'>
            <p>{pokemonLoadErrorMessage}</p>
            <button className='guessButton' onClick={clearRoundAndLoadNextPokemon}>
              Retry
            </button>
          </div>
        )}

        {currentPokemon && (
          <img
            className={`pokemonImage ${isAnswerRevealed ? "pokemonRevealed" : "pokemonSilhouette"}`}
            src={currentPokemon.imageUrl}
            alt={isAnswerRevealed ? formatPokemonName(currentPokemon.name) : "Pokemon silhouette"}
            draggable={false}
          />
        )}
      </div>

      <form className='guessForm' onSubmit={handleGuessFormSubmit}>
        <input
          ref={guessInputRef}
          className='guessInput'
          type='text'
          value={guessInputText}
          onChange={updateGuessInputText}
          placeholder='Enter your guess...'
          disabled={areGuessControlsDisabled}
          readOnly={isAnswerRevealed}
          autoComplete='off'
          spellCheck={false}
        />

        <button
          className='guessButton'
          type='submit'
          disabled={areGuessControlsDisabled}
        >
          {isAnswerRevealed ? "Next" : "Guess"}
        </button>

        {!isAnswerRevealed && (
          <button
            className='guessButton skipButton'
            type='button'
            onClick={skipPokemonAndRevealAnswer}
            disabled={areGuessControlsDisabled}
          >
            Skip
          </button>
        )}
      </form>

      <p className={`guessFeedback feedback-${roundStatus}`}>
        {getFeedbackMessage()}
      </p>
    </div>
  );
}

export default Guessing;
