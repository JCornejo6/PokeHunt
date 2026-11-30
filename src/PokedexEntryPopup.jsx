import { useEffect, useRef, useState } from 'react';
import { fetchPokemonPopupDetails, formatPokemonName } from './pokeApi.js';
import { POKEMON_TYPE_COLORS, UNKNOWN_TYPE_COLOR } from './pokemonTypeColors.js';

const CENTIMETERS_PER_INCH = 2.54;
const POUNDS_PER_KILOGRAM = 2.20462;

// 0.4 -> "0.4 m (1'04")", the same feet/inches style the Pokemon games use
function formatHeight(heightInMeters) {
  const totalInches = Math.round((heightInMeters * 100) / CENTIMETERS_PER_INCH);
  const feet = Math.floor(totalInches / 12);
  const leftoverInches = String(totalInches % 12).padStart(2, "0");
  return `${heightInMeters.toFixed(1)} m (${feet}'${leftoverInches}")`;
}

// 6 -> "6.0 kg (13.2 lbs)"
function formatWeight(weightInKilograms) {
  const weightInPounds = (weightInKilograms * POUNDS_PER_KILOGRAM).toFixed(1);
  return `${weightInKilograms.toFixed(1)} kg (${weightInPounds} lbs)`;
}

// One colored type badge, e.g. a green "GRASS"
function PokemonTypeBadge({ typeName }) {
  const badgeColor = POKEMON_TYPE_COLORS[typeName] || UNKNOWN_TYPE_COLOR;
  return (
    <span className="pokemonTypeBadge" style={{ "--type-color": badgeColor }}>
      {typeName}
    </span>
  );
}

// Popup over the pokedex showing one caught pokemon's name, number, types, sprite, height and weight.
function PokedexEntryPopup({ pokemon, onClose }) {
  const [popupDetails, setPopupDetails] = useState(null);
  const [popupDetailsErrorMessage, setPopupDetailsErrorMessage] = useState(null);
  const closeButtonRef = useRef(null);

  const pokemonDisplayName = formatPokemonName(pokemon.name);
  const pokedexNumber = `#${String(pokemon.id).padStart(3, "0")}`;

  // Saves only keep id, name and sprite, so types, height and weight are fetched when the popup opens
  useEffect(function loadPopupDetails() {
    const popupDetailsRequestAbortController = new AbortController();

    fetchPokemonPopupDetails(pokemon.id, popupDetailsRequestAbortController.signal)
      .then(function showPopupDetails(loadedPopupDetails) {
        setPopupDetails(loadedPopupDetails);
      })
      .catch(function showPopupDetailsError(fetchError) {
        // The popup closed before the request finished
        if (fetchError.name === "AbortError") {
          return;
        }
        setPopupDetailsErrorMessage("Couldn't reach PokeAPI.");
      });

    return function cancelPopupDetailsRequest() {
      popupDetailsRequestAbortController.abort();
    };
  }, [pokemon.id]);

  // Give the close button focus when the popup opens, so the keyboard works right away
  useEffect(function focusCloseButtonOnOpen() {
    closeButtonRef.current.focus();
  }, []);

  // Escape closes the popup
  useEffect(function closePopupOnEscapeKey() {
    function closeIfEscapePressed(keyboardEvent) {
      if (keyboardEvent.key === "Escape") {
        onClose();
      }
    }

    document.addEventListener("keydown", closeIfEscapePressed);
    return function stopListeningForEscapeKey() {
      document.removeEventListener("keydown", closeIfEscapePressed);
    };
  }, [onClose]);

  // Clicks inside the popup shouldn't reach the dark backdrop, which closes it
  function keepClickInsidePopup(clickEvent) {
    clickEvent.stopPropagation();
  }

  function getStatText(formatStat) {
    if (popupDetailsErrorMessage) {
      return popupDetailsErrorMessage;
    }
    if (!popupDetails) {
      return "Loading...";
    }
    return formatStat(popupDetails);
  }

  return (
    <div className="pokedexEntryBackdrop" onClick={onClose}>
      <section
        className="pokedexEntryPopup"
        role="dialog"
        aria-modal="true"
        aria-label={`${pokemonDisplayName} details`}
        onClick={keepClickInsidePopup}
      >
        <header className="pokedexEntryPopupHeader">
          <div className="pokedexEntryPopupTitle">
            <div className="pokedexEntryPopupNameRow">
              <span className="pokedexEntryPopupNumber">{pokedexNumber}</span>
              <h3 className="pokedexEntryPopupName">{pokemonDisplayName}</h3>
            </div>

            {/* Types go under the name once they've loaded; the row keeps its height meanwhile */}
            <div className="pokedexEntryPopupTypes">
              {popupDetails && popupDetails.typeNames.map(function renderTypeBadge(typeName) {
                return <PokemonTypeBadge key={typeName} typeName={typeName} />;
              })}
            </div>
          </div>

          <button
            ref={closeButtonRef}
            className="pokedexClose"
            type="button"
            onClick={onClose}
            aria-label={`Close ${pokemonDisplayName} details`}
          >
            close
          </button>
        </header>

        <div className="pokedexEntryPopupScreen">
          <div className="pokedexEntryPopupSpritePanel">
            <img src={pokemon.imageUrl} alt={pokemonDisplayName} />
          </div>

          <dl className="pokedexEntryPopupStats">
            <div className="pokedexEntryPopupStat">
              <dt>Height</dt>
              <dd>{getStatText(function formatLoadedHeight(loaded) {
                return formatHeight(loaded.heightInMeters);
              })}</dd>
            </div>

            <div className="pokedexEntryPopupStat">
              <dt>Weight</dt>
              <dd>{getStatText(function formatLoadedWeight(loaded) {
                return formatWeight(loaded.weightInKilograms);
              })}</dd>
            </div>
          </dl>
        </div>
      </section>
    </div>
  );
}

export default PokedexEntryPopup;
