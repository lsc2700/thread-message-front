import React from 'react'
import { useRecoilState } from 'recoil'
import errorIcon from '@assets/img/error_alert_img.png';
import yesIcon from '@assets/img/success_alert_img.png';
import confirmIcon from '@assets/img/confirm_alert_img.png';
import errorOrYesModalState from '@recoil/commonModal/atom';
import { imgTypes } from '@recoil/commonModal/types';

/*
    status: 모달 상태
    title: 메인 텍스트
    text: 부가 설명
    imgType: 'error' or 'yes' or 'confirm'
    modalBG: 뒷 배경 사용 여부
    yesCallBack: 확인 버튼 클릭 시 실행되는 함수
    topButton: 최상단 버튼 클릭 시 실행되는 함수 (닫기 버튼에 함수 부여할 경우 yesCallBack 사용)
    bottomButton: 최하단 버튼 클릭 시 실행되는 함수
 */

const CommonModal = () => {
  const [errorOrYesModal, setErrorOrYesModal] = useRecoilState(errorOrYesModalState);
  const { status, imgType, title, text, modalBG, yesCallBack, topButton, bottomButton } =
    errorOrYesModal;
  console.log('CommonModal', status);
  if (!status) return null;

  const modalCloseHandler = () => {
    if (yesCallBack) {
      yesCallBack();
    }

    setErrorOrYesModal((prevState) => ({
      ...prevState,
      status: false,
    }));
  };

  const modalCloseWithTopButtonHandler = () => {
    if (topButton) {
      topButton.callback();
    }

    setErrorOrYesModal((prevState) => ({
      ...prevState,
      status: false,
    }));
  };

  const modalCloseWithBottomButtonHandler = () => {
    if (bottomButton) {
      bottomButton.callback();
    }

    setErrorOrYesModal((prevState) => ({
      ...prevState,
      status: false,
    }));
  };

  const reasonListClasses = "flex flex-col gap-3 p-4 w-full";
  const reasonButtonClasses = "w-full p-4 border border-gray-200 rounded-[0.7rem] bg-white text-gray-700 text-base transition-all duration-200 hover:bg-gray-100";
  const reasonButtonSelectedClasses = "bg-blue-600 text-white border-blue-600";

  return (
    <>
      {status && (
        <>
          <div className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 flex flex-col items-center p-5 bg-white min-w-[23rem] max-w-[27rem] h-auto rounded-[1.2rem] z-[9999] animate-fadeIn 2xl:w-[55%] 2xl:max-w-none 2xl:p-6 2xl:rounded-[1.4rem] low-screen:top-auto low-screen:bottom-[15px] low-screen:translate-y-0 low-screen:p-[15px] low-screen:rounded-[40px]">
            <div className="pb-4 flex items-center justify-center low-screen:hidden 2xl:pb-6">
              {imgType === imgTypes.YES && (
                <img className="w-1/2 2xl:w-[45%]" src={yesIcon} alt="체크 아이콘" />
              )}

              {imgType === imgTypes.ERROR && (
                <img className="w-1/2 2xl:w-[45%]" src={errorIcon} alt="에러 아이콘" />
              )}

              {imgType === imgTypes.CONFIRM && (
                <img className="w-1/2 2xl:w-[45%]" src={confirmIcon} alt="확인 아이콘" />
              )}
            </div>
            <div className="flex flex-col items-center text-center px-2">
              <span className="text-[1.3rem] mb-[0.9rem] font-medium break-keep leading-[1.3] 2xl:text-[1.7rem] 2xl:mb-[0.7rem]">{title}</span>
              {text && <span className="whitespace-pre-line text-center leading-[1.3] text-base px-[0.3rem] text-gray-600 font-light break-keep 2xl:text-[1.3rem] 2xl:leading-[1.5]">{text}</span>}
            </div>

            {topButton ? (
              <div className="mt-4 w-full flex flex-col 2xl:mt-4">
                <button
                  className="w-full text-base py-3 rounded-[0.7rem] bg-blue-600 text-white low-screen:p-5 low-screen:rounded-[30px] 2xl:text-[1.2rem] 2xl:p-[1.2rem] 2xl:rounded-[1rem] high-contrast:bg-white high-contrast:text-black high-contrast:border-[0.07rem]"
                  onClick={modalCloseWithTopButtonHandler}
                >
                  {topButton.text}
                </button>

                {bottomButton ? (
                  <button
                    className="w-full text-base bg-white text-blue-600 pt-4 2xl:text-[1.2rem] 2xl:py-[1.4rem] 2xl:pb-[0.5rem] low-screen:p-5 low-screen:rounded-[30px] high-contrast:p-[1.2rem] high-contrast:rounded-[1rem] high-contrast:border-[0.07rem] high-contrast:mt-2"
                    onClick={modalCloseWithBottomButtonHandler}
                  >
                    {bottomButton.text}
                  </button>
                ) : (
                  <button
                    className="w-full text-base bg-white text-blue-600 pt-4 2xl:text-[1.2rem] 2xl:py-[1.4rem] 2xl:pb-[0.5rem] low-screen:p-5 low-screen:rounded-[30px] high-contrast:p-[1.2rem] high-contrast:rounded-[1rem] high-contrast:border-[0.07rem] high-contrast:mt-2"
                    onClick={modalCloseHandler}
                  >
                    닫기
                  </button>
                )}
              </div>
            ) : (
              <button
                className={`w-full mt-4 text-base py-3 rounded-[0.7rem] 2xl:text-[1.5rem] 2xl:py-3 2xl:rounded-[0.6rem] ${imgType === imgTypes.YES
                  ? 'bg-blue-600 text-white'
                  : 'bg-gray-200 text-black'
                  }`}
                onClick={modalCloseHandler}
              >
                확인
              </button>
            )}
          </div>
          {modalBG && <div className="fixed top-0 left-0 w-screen h-screen bg-black opacity-50 z-[2000]" onClick={modalCloseHandler}></div>}
        </>
      )}
    </>
  );
};

export default CommonModal;