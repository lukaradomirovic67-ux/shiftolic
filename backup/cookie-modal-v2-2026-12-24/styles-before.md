# Cookie modal styles before v2 (24.12.2026), only the ones v2 changes

## cookie-modal_item (c... e33da2fc-281e-df1e-ff6d-78f273f5e4b3)
base: display flex; padding 1.25rem 0; justify-content space-between; align-items flex-start; border-top 1px solid #e3eae6; column-gap 1.5rem (no flex-wrap)
small: column-gap 1rem

## cookie-modal_actions (cca27a67-26cf-c33c-12c5-baf4996f9dd6)
base: display grid; margin-top .5rem; margin-right -2.25rem; margin-left -2.25rem; padding-top 1.25rem; padding-right 2.25rem; padding-left 2.25rem; justify-content end; grid-auto-flow column; grid-auto-columns 9.125rem; border-top 1px solid #e3eae6; column-gap .625rem; row-gap .625rem
small: margin-right -1.5rem; margin-left -1.5rem; padding-top 1rem; padding-right 1.5rem; padding-left 1.5rem; justify-content stretch; column-gap .5rem; grid-auto-columns minmax(0, 1fr)

## cookie-modal_toggle.is-on (4565cc87-6438-d256-85bc-808432dafa25)
background-color #5bd3a9; box-shadow inset 0 0 0 1px rgba(31, 107, 74, 0.6), 0 0 0 4px rgba(91, 211, 169, 0.14), 0 6px 16px -4px rgba(91, 211, 169, 0.55)

## cookie-modal_dialog (c678ea3a-382a-ff4b-4628-7061596b269b), not changed, for reference
base padding 2.25rem 2.25rem 2rem; small padding 1.5rem 1.5rem 1.25rem; overflow-y auto

## Elements (Footer component a84f52e6-89fa-5c5d-f18b-cf1f598b378d)
cookie-modal_list ebbbf904-b092-66c6-7bab-71d728d7724a
  item Necessary d52038f6-a4f3-f7b4-7dbe-53da0c61acf5
  item Analytics a6d80ee3-c707-e4d5-e7e5-19661fb5ea41
cookie-modal_actions 7ed12873-49b8-5aa7-4697-19dcb5cd691c
  Save settings 83b804ba-4c15-0659-b857-87b0ae43a943 (cookie-button, data-cookie=save)
  Accept all c93afcdb-2da0-1f2e-5fd7-a1bf5dc3582c (cookie-button is-primary, data-cookie=accept)
Published modal markup: modal-staging.html
