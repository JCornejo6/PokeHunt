import { useState } from 'react';
import { formatPokemonName, TOTAL_CATCHABLE_POKEMON } from './pokeApi.js';
import PokedexEntryPopup from './PokedexEntryPopup.jsx';

function Pokedex({ caughtPokemon, onClose }) {
  // The caught pokemon whose details popup is open, or null when no popup is open
  const [selectedPokemon, setSelectedPokemon] = useState(null);

 //pop up for pokemon info
  function openEntryPopup(pokemon) {
    setSelectedPokemon(pokemon);
  }
//close pop up 
  function closeEntryPopup() {
    setSelectedPokemon(null);
  }

  return (
    <section className="pokedex" aria-label="Pokédex">
      <header className="pokedexHeader">
        <div className="pokedexCamera" aria-hidden="true" />

        <div className="pokedexLights" aria-hidden="true">
          <span />
           <span />
            <span />
            </div>

        <button 
        className = "pokedexClose"
        type = "button"
        onClick={onClose}
        aria-label="Close Pokedex"
        >
          close
        </button>
        </header>

        <div className = "pokedexBody">
        <div className = "pokedexScreen">
        <div className = "pokedexScreenTop">
          <h2>Pokedex</h2>
          <p>Caught: {caughtPokemon.length} / {TOTAL_CATCHABLE_POKEMON}</p>
          </div>

          {caughtPokemon.length === 0? (
            <p className="pokedexEmpty">No Pokemon found.
            Guess correctly to add one! </p>
          ) : (
            <div className = "pokemonGrid">
              {caughtPokemon.map((pokemon) => (
                <article
                  className = "pokedexEntry"
                  key = {pokemon.id}
                  role="button"
                  tabIndex={0}
                  aria-label={`Show details for ${formatPokemonName(pokemon.name)}`}
                  onClick={() => openEntryPopup(pokemon)}
                  onKeyDown={(keyboardEvent) => openEntryPopupFromKeyboard(keyboardEvent, pokemon)}
                >
                  <img
                  src = {pokemon.imageUrl}
                  alt = {formatPokemonName(pokemon.name)}
                  />

                  <span className = "pokedexNumber">
                    #{String(pokemon.id).padStart(3,"0")}
                    </span> 

                    <strong> {formatPokemonName(pokemon.name)} 
                    </strong>
                    </article>
                    ))}
                    </div>
          )}
          </div>
          </div>
      
      {/*Show pop up when pokemon selected */}
          {selectedPokemon && (
            <PokedexEntryPopup
              key={selectedPokemon.id}
              pokemon={selectedPokemon}
              onClose={closeEntryPopup}
            />
          )}
          </section>
  );
}

    export default Pokedex;