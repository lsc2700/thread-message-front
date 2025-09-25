import React, { ChangeEvent } from 'react';
import searchIcon from '@assets/icon/search_icon.png';

interface SearchStoreListInputProps {
  searchHandler: (event: ChangeEvent<HTMLInputElement>) => void;
}

const SearchStoreListInput = ({ searchHandler }: SearchStoreListInputProps) => {
  return (
    <div className="mb-3 flex items-center rounded bg-white p-2 rounded-lg border border-gray-200">
      <img className="h-4 w-4" src={searchIcon} alt="검색 아이콘" />
      <input
        className="ml-2 w-full border-none bg-transparent outline-none"
        type="text"
        placeholder="찾으시는 지점을 입력해주세요."
        onChange={searchHandler}
      />
    </div>
  );
};

export default SearchStoreListInput;
