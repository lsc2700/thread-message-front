import React from 'react';
import spinnerGray from '@assets/gif/spnnier(gray).gif';
import spinnerWhite from '@assets/gif/spnnier(white).gif';

interface LoadingProps {
  useWhite?: boolean;
}

const Loading = ({ useWhite }: LoadingProps) => {
  return (
    <div className='flex justify-center items-center h-full'>
      <img src={useWhite ? spinnerWhite : spinnerGray} alt="로딩바" className="w-10 h-10" />
    </div>
  );
};

export default Loading;
