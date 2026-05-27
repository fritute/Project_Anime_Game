import React, { useState, useEffect, useRef } from 'react';

interface AutocompleteOption {
  id: number;
  name: string;
  imageUrl: string;
}

interface AutocompleteProps {
  options: AutocompleteOption[];
  onSelect: (option: AutocompleteOption) => void;
  placeholder?: string;
  disabled?: boolean;
}

export const Autocomplete: React.FC<AutocompleteProps> = ({
  options,
  onSelect,
  placeholder = 'Digite para buscar...',
  disabled = false,
}) => {
  const [inputValue, setInputValue] = useState('');
  const [filteredOptions, setFilteredOptions] = useState<AutocompleteOption[]>([]);
  const [showDropdown, setShowDropdown] = useState(false);
  const [selectedIndex, setSelectedIndex] = useState(-1);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Normaliza string para comparação
  const normalizeString = (str: string): string => {
    return str
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '');
  };

  // Filtra opções baseado no input
  useEffect(() => {
    if (inputValue.trim() === '') {
      setFilteredOptions([]);
      setShowDropdown(false);
      return;
    }

    const normalized = normalizeString(inputValue);
    const filtered = options
      .filter((option) => normalizeString(option.name).includes(normalized))
      .slice(0, 8); // Máximo 8 opções

    setFilteredOptions(filtered);
    setShowDropdown(filtered.length > 0);
    setSelectedIndex(-1);
  }, [inputValue, options]);

  // Fecha dropdown ao clicar fora
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setShowDropdown(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Navegação com teclado
  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (!showDropdown) return;

    switch (e.key) {
      case 'ArrowDown':
        e.preventDefault();
        setSelectedIndex((prev) => Math.min(prev + 1, filteredOptions.length - 1));
        break;
      case 'ArrowUp':
        e.preventDefault();
        setSelectedIndex((prev) => Math.max(prev - 1, -1));
        break;
      case 'Enter':
        e.preventDefault();
        if (selectedIndex >= 0 && selectedIndex < filteredOptions.length) {
          handleSelect(filteredOptions[selectedIndex]);
        }
        break;
      case 'Escape':
        setShowDropdown(false);
        break;
    }
  };

  const handleSelect = (option: AutocompleteOption) => {
    setInputValue('');
    setShowDropdown(false);
    setSelectedIndex(-1);
    onSelect(option);
    inputRef.current?.blur();
  };

  return (
    <div className="autocomplete-container" ref={dropdownRef}>
      <input
        ref={inputRef}
        type="text"
        className="autocomplete-input"
        value={inputValue}
        onChange={(e) => setInputValue(e.target.value)}
        onKeyDown={handleKeyDown}
        placeholder={placeholder}
        disabled={disabled}
        autoComplete="off"
      />
      
      {showDropdown && filteredOptions.length > 0 && (
        <div className="autocomplete-dropdown">
          {filteredOptions.map((option, index) => (
            <button
              key={option.id}
              className={`autocomplete-option ${index === selectedIndex ? 'selected' : ''}`}
              onClick={() => handleSelect(option)}
              type="button"
            >
              <img
                src={option.imageUrl}
                alt={option.name}
                className="autocomplete-image"
                loading="lazy"
              />
              <span className="autocomplete-name">{option.name}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
};
