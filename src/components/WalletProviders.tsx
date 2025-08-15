import { useState } from "react"
import { useSyncProviders } from "../hooks/useSyncProviders"
import {
  formatAddress,
  formatChainAsNum
} from "../utils"

export const DiscoverWalletProviders = () => {
  const [selectedWallet, setSelectedWallet] = useState<EIP6963ProviderDetail>()
  const [userAccount, setUserAccount] = useState<string>("")
  const [userChain, setUserChain] = useState<string>("")
  const providers = useSyncProviders()

  // Connect to the selected provider using eth_requestAccounts.
  const handleConnect = async (providerWithInfo: EIP6963ProviderDetail) => {
    const accounts: string[] | undefined =
      await (
        providerWithInfo.provider
          .request({ method: "eth_requestAccounts" })
          .catch(console.error)
      ) as string[] | undefined;

    if (accounts?.[0]) {
      setSelectedWallet(providerWithInfo)
      setUserAccount(accounts?.[0])
    }

    const chainId: string | undefined =
      await (
        providerWithInfo.provider
          .request({ method: "eth_chainId" })
          .catch(console.error)
      ) as string | undefined;

    if (chainId) {
      setUserChain(chainId)
    }
  }

  // Check accounts changes
  const handleAccountChanges = async (providerWithInfo: EIP6963ProviderDetail) => {
    providerWithInfo.provider.on("accountsChanged", (accounts: Array<string>) => {
      setUserAccount(accounts?.[0])
    })
  }

  // Check chain changes
  const handleChainChanges = async (providerWithInfo: EIP6963ProviderDetail) => {
    providerWithInfo.provider.on("chainChanged", (chainId: string) => {
      console.log(formatChainAsNum(chainId))
      setUserChain(chainId)
    })
  }

  // Display detected providers as connect buttons.
  return (
    <>
      <h2>Wallets Detected:</h2>
      <div>
        {
          providers.length > 0 ? providers?.map((provider: EIP6963ProviderDetail) => (
            <button key={provider.info.uuid} onClick={() => {
              handleConnect(provider)
              handleAccountChanges(provider)
              handleChainChanges(provider)
            }} >
              <img src={provider.info.icon} alt={provider.info.name} />
              <div>{provider.info.name}</div>
            </button>
          )) :
            <div>
              No Announced Wallet Providers
            </div>
        }
      </div>
      <hr />
      <h2>{userAccount ? "" : "No "}Wallet Selected</h2>
      {userAccount &&
        <div>
          <div>
            <img src={selectedWallet.info.icon} alt={selectedWallet.info.name} />
            <div>{selectedWallet.info.name}</div>
            <div>Chain: {formatChainAsNum(userChain)}</div>
            <div>Address: {formatAddress(userAccount)}</div>
          </div>
        </div>
      }
      <hr />
      <h2>{userAccount ? "Let's " : "Connect to "}check those passords</h2>
      {userAccount &&
        <div>
          <button key="dpass" onClick={() => {
            console.log("dpass!")
          }}>
            <img src={"/dapphomes.ico"} alt={"dpass"} />
          </button>
        </div>
      }
    </>
  )
}
