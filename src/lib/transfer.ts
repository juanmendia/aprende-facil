export type TransferDetails = {
  alias: string;
  cbu: string;
  holder: string;
  bank: string;
};

export function transferDetails(): TransferDetails {
  return {
    alias: process.env.TRANSFER_ALIAS?.trim() ?? "",
    cbu: process.env.TRANSFER_CBU?.trim() ?? "",
    holder: process.env.TRANSFER_HOLDER?.trim() ?? "",
    bank: process.env.TRANSFER_BANK?.trim() ?? "",
  };
}

export function transferReady() {
  const details = transferDetails();
  return Boolean(details.alias || details.cbu);
}
