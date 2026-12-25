import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/componentsShadcn/ui/sheet";
import { ShoppingBag, X } from "lucide-react";
import { useCartContext } from "@/context/cart/hooks/useCartContext";
import { Link } from "react-router-dom";
import emptyCartSVG from "@/assets/undraw_empty-cart_574u.svg";
import { useTranslation } from "react-i18next";
import { crosshatchPattern } from "@/lib/crosshatchPattern";
import CartItem from "./cartItem";
import { useCartLines } from "@/context/cart/hooks/useCartLines";
import {
  triggerClass,
  badgeClass,
  sheetContentClass,
  headerClass,
  titleClass,
  itemCountClass,
  closeButtonClass,
  scrollAreaClass,
  itemListClass,
  footerClass,
  subtotalLabelClass,
  subtotalValueClass,
  checkoutButtonClass,
} from "./menuCart.styles";

const ShoppingCart = () => {
  const { t } = useTranslation();
  const { cart } = useCartContext();

  // The badge and count come from the stored cart, so no request is needed
  // until the sheet opens.
  const totalItems = cart.reduce(
    (total, product) => total + product.quantity,
    0,
  );

  return (
    <Sheet>
      <SheetTrigger aria-label={t("a11y.openCart")} className={triggerClass()}>
        <ShoppingBag className="w-4 h-4 2xl:w-5 2xl:h-5 text-neutral-300" />
        {totalItems > 0 && <span className={badgeClass()}>{totalItems}</span>}
      </SheetTrigger>

      <SheetContent
        side="right"
        className={sheetContentClass()}
        aria-describedby={undefined}
        hideClose
      >
        {/* Header */}
        <SheetHeader className={headerClass()}>
          <SheetTitle className={titleClass()}>
            <ShoppingBag className="w-5 h-5 2xl:w-6 2xl:h-6 shrink-0" />
            {t("cart.yourCart")}
            <span className={itemCountClass()}>
              {totalItems} {totalItems === 1 ? t("cart.item") : t("cart.items")}
            </span>
          </SheetTitle>
          <SheetClose
            aria-label={t("a11y.closeCart")}
            className={closeButtonClass()}
          >
            <X className="w-[18px] h-[18px] 2xl:w-5 2xl:h-5" />
          </SheetClose>
        </SheetHeader>

        <MenuCartBody />
      </SheetContent>
    </Sheet>
  );
};

/**
 * The sheet's list and subtotal. A separate component because Radix mounts the
 * sheet's content only while it's open, so the catalogue request for the cart
 * runs on open, not on every page load (the cart button is in the header).
 */
const MenuCartBody = () => {
  const { t } = useTranslation();
  const { removeFromCart, changeQuantity } = useCartContext();
  const { lines, totalCost, isLoading } = useCartLines();

  // Blank while the first request is in flight, rather than flashing the
  // empty-cart picture for a cart that has items.
  if (isLoading) return <div className={scrollAreaClass()} />;

  return (
    <>
      {/* Cart items */}
      <div
        className={scrollAreaClass()}
        style={{
          scrollbarWidth: "thin",
          scrollbarColor: "#404040 transparent",
        }}
      >
        {lines.length > 0 ? (
          <div className={itemListClass()}>
            {lines.map((product) => (
              <CartItem
                key={product.id}
                product={product}
                changeQuantity={changeQuantity}
                removeFromCart={removeFromCart}
              />
            ))}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center h-full gap-5 py-10">
            <div
              className="relative w-40 h-40 2xl:w-52 2xl:h-52 rounded-full flex items-center justify-center overflow-hidden"
              style={{
                background:
                  "linear-gradient(135deg, rgb(var(--color-brand)) 0%, rgb(120 15 15) 100%)",
              }}
            >
              <div
                className="absolute inset-0 pointer-events-none opacity-[0.06]"
                style={{
                  backgroundImage: crosshatchPattern,
                }}
              />
              <img
                src={emptyCartSVG}
                alt=""
                className="relative w-24 h-24 2xl:w-32 2xl:h-32 object-contain"
              />
            </div>
            <p className="text-neutral-500 text-sm 2xl:text-base font-medium">
              {t("cart.emptyCartMenu")}
            </p>
          </div>
        )}
      </div>

      {/* Footer */}
      {lines.length > 0 && (
        <div className={footerClass()}>
          <div className="flex items-center justify-between mb-4">
            <span className={subtotalLabelClass()}>{t("cart.subtotal")}</span>
            <span className={subtotalValueClass()}>
              ${totalCost.toFixed(2)}
            </span>
          </div>
          <SheetClose asChild>
            <Link to="/dashboard/cartPage">
              <button className={checkoutButtonClass()}>
                {t("cart.checkout")}
              </button>
            </Link>
          </SheetClose>
        </div>
      )}
    </>
  );
};

export default ShoppingCart;
