import React from "react";
import "../styles/SearchForm.css";

export default function SearchForm({ onChangeValue }) {
  return (
    <input
      type="text"
      placeholder="Tìm theo name, username"
      onChange={(e) => onChangeValue(e.target.value)}
      className="search-input"
    />
  );
}
