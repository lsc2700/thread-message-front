export interface ButtonOption {
  text: string;
  callback: () => void;
}

export interface ErrorOrYesModalProps {
  status: boolean;
  imgType: imgTypes;
  title: string;
  text?: string;
  modalBG: boolean;
  yesCallBack?: () => void;
  topButton?: ButtonOption;
  bottomButton?: ButtonOption;
}

export enum imgTypes {
  YES = 'YES',
  ERROR = 'ERROR',
  CONFIRM = 'CONFIRM',
}

