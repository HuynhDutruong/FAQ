'use client';

import React, { useState, useMemo } from 'react';
import { BIBLE_CHARACTERS, BibleCharacter } from '@/lib/bible/bibleCharacters';
import { removeAccents } from '@/lib/textUtils';
import CharacterProfileModal from '@/components/CharacterProfileModal';
import { DauMuc, OTim } from '@/components/Muc';

export default function BibleCharactersPage() {
  const [searchQuery, setSearchQuery] = useState('');
  const [activeCharacter, setActiveCharacter] = useState<BibleCharacter | null>(null);

  // Filter characters based on search
  const filteredCharacters = useMemo(() => {
    if (!searchQuery.trim()) return BIBLE_CHARACTERS;
    
    const q = removeAccents(searchQuery.trim().toLowerCase());
    return BIBLE_CHARACTERS.filter((c) => {
      const nameMatch = removeAccents(c.name.toLowerCase()).includes(q);
      const aliasMatch = c.aliases.some(a => removeAccents(a.toLowerCase()).includes(q));
      const roleMatch = removeAccents(c.role.toLowerCase()).includes(q);
      return nameMatch || aliasMatch || roleMatch;
    });
  }, [searchQuery]);

  return (
    <main className="trang-muc">
      <DauMuc ten="Nhân vật Kinh Thánh" />
      <div className="thanh-loc"><OTim nhan="Tìm nhân vật, ví dụ: Đa-vít" giaTri={searchQuery} doi={setSearchQuery} /></div>
      {filteredCharacters.length === 0 && <div className="muc-trong"><p>Không có nhân vật nào khớp.</p></div>}
      <div className="bon-chuong ba-cot">
        {filteredCharacters.map((c) => (
          <button key={c.id} type="button" onClick={() => setActiveCharacter(c)}>
            <span className="bon-chuong-anh"><img src={c.imageUrl} alt="" /></span>
            <span className="bon-chuong-chu">
              <small>{c.role}</small>
              <b>{c.name}</b>
              <span>{c.shortSummary}</span>
            </span>
          </button>
        ))}
      </div>

      {/* MODAL */}
      <CharacterProfileModal
        character={activeCharacter}
        onClose={() => setActiveCharacter(null)}
      />
    </main>
  );
}
