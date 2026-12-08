// HAMBURGER ICON AND NAVLINKS
const hamburgerIcon = document.querySelector('.hamburgerIcon');
const navLinks = document.querySelector('.navLinks');

hamburgerIcon.addEventListener('click', () => {
  hamburgerIcon.classList.toggle('active');
  navLinks.classList.toggle('active');
  // GETTING THE ARIA-EXPANDED ATTRIBUTE
  const isExpanded = hamburgerIcon.getAttribute('aria-expanded') === 'true';
  // CHANGING THE ARIA-EXPANDED ATTRIBUTE
  const newState = !isExpanded;
  // SETTING THE NEW ARIA-EXPANDED ATTRIBUTE
  hamburgerIcon.setAttribute('aria-expanded', newState);
  // CONDITIONING THE ARIA-LABEL
  const newLabel = newState === true ? 'Close Navigation Menu' : 'Open Navigation Menu';
  // SETTING THE NEW ARIA-LABEL ATTRIBUTE
  hamburgerIcon.setAttribute('aria-label', newLabel);
});

// SHOP PAGE JAVASCRIPT
const categoryBtn = document.querySelectorAll('.categoryBtn');

categoryBtn.forEach((btn) => {
  btn.addEventListener('click', () => {
    const activeBtn = document.querySelector('.categoryBtn.active');
    activeBtn.classList.remove('active');
    btn.classList.add('active');
    const selectedCategory = btn.dataset.category;
    const productCards = document.querySelectorAll('.productCard');
    productCards.forEach((productCard) => {
      const productCategory = productCard.dataset.category;
      if (selectedCategory === 'all' || selectedCategory === productCategory) {
        productCard.style.display = 'flex';
      } else {
        productCard.style.display = 'none';
      }
    });
  });
});

const productData = [
  {
    name: 'Maca Syrup',
    price: 7500,
    category: 'women',
    image: 'images/Maca syrup.png',
    alt: 'Maca Syrup',
    id: '01',
  },

  {
    name: 'Dynewell Weight Gain',
    price: 6000,
    category: 'general',
    image: 'images/Dynewell pLUS.png',
    alt: 'Dynewell Weight Gain',
    id: '02',
  },

  {
    name: 'Dick Enlargement & Men Syrup',
    price: 12000,
    category: 'men',
    image: 'images/Men syrup.png',
    alt: 'Dick Enlargement & Men Syrup',
    id: '03',
  },

  {
    name: 'Dynewell Butt Syrup',
    price: 7500,
    category: 'women',
    image: 'images/Dynewell syrup.png',
    alt: 'Dynewell Butt Syrup',
    id: '04',
  },

  {
    name: 'Probiotic Gummies',
    price: 4000,
    category: 'women',
    image: 'images/Gummies.png',
    alt: 'Probiotics Gummies',
    id: '05',
  },

  {
    name: 'Dick Enlargement Oil',
    price: 6000,
    category: 'men',
    image: 'images/Dick enlargement Oil.avif',
    alt: 'Dick Enlargement Oil',
    id: '06',
  },

  {
    name: 'Dick Enlargement Pills',
    price: 5000,
    category: 'men',
    image: 'images/Dick Enlargement Pills.avif',
    alt: 'Dick Enlargement Pills',
    id: '07',
  },

  {
    name: 'Spanish Gold Fly',
    price: 1500,
    category: 'general',
    image: 'images/Gold Fly.avif',
    alt: 'Spanish Gold Fly',
    id: '08',
  },

  {
    name: 'Jedi Man Power Kit',
    price: 25000,
    category: 'men',
    image: 'images/Jedi Man Power Kit.avif',
    alt: 'Jedi Man Power Kit',
    id: '09',
  },

  {
    name: 'Libidi Booster',
    price: 5000,
    category: 'women',
    image: 'images/Libido Booster.avif',
    alt: 'Libidi Booster',
    id: '10',
  },

  {
    name: 'Madurasa Honey',
    price: 1500,
    category: 'women',
    image: 'images/Madurasa Honey.avif',
    alt: 'Madurasa Honey',
    id: '11',
  },

  {
    name: 'Man Power Kit',
    price: 20000,
    category: 'men',
    image: 'images/Man Power Kit.avif',
    alt: 'Man Power Kit',
    id: '12',
  },

  {
    name: 'Meduim Sized Infection Flusher',
    price: 10000,
    category: 'general',
    image: 'images/Medium Sized Infection Flusher.avif',
    alt: 'Meduim Sized Infection Flusher',
    id: '13',
  },

  {
    name: 'Period Pants',
    price: 5000,
    category: 'women',
    image: 'images/Period Pants.avif',
    alt: 'Period Pants',
    id: '14',
  },

  {
    name: 'Pussy Tightening Gel',
    price: 4000,
    category: 'women',
    image: 'images/Pussy Tightening Gel (1).avif',
    alt: 'Pussy Tightening Gel',
    id: '15',
  },

  {
    name: 'Pussy Tightening Wand',
    price: 5000,
    category: 'women',
    image: 'images/Pussy Tightening Wand.avif',
    alt: 'Pussy Tightening Wand',
    id: '16',
  },

  {
    name: 'Scorpion Drink',
    price: 1500,
    category: 'general',
    image: 'images/Scorpion Drink.avif',
    alt: 'Scorpion Drink',
    id: '17',
  },

  {
    name: 'Small Sized Infection Flusher',
    price: 5000,
    category: 'general',
    image: 'images/Small Sized Infection Flusher.avif',
    alt: 'Small Sized Infection Flusher',
    id: '18',
  },

  {
    name: "smoker's Tea",
    price: 12000,
    category: 'general',
    image: "images/Smoker's Tea.avif",
    alt: "smoker's Tea",
    id: '19',
  },

  {
    name: 'Sweetness And Wellness Syrup',
    price: 5000,
    category: 'women',
    image: 'images/Sweetness and Wetness Syrup.avif',
    alt: 'Sweetness And Wellness Syrup',
    id: '20',
  },

  {
    name: 'Weight Gain Kit',
    price: 20000,
    category: 'general',
    image: 'images/Weight Gain kit.avif',
    alt: 'Weight Gain Kit',
    id: '21',
  },

  {
    name: 'Yoni Pearls',
    price: 2000,
    category: 'women',
    image: 'images/Yoni Pearls.avif',
    alt: 'Yoni Pearls',
    id: '22',
  },

  {
    name: 'Zahidi Butt Pills',
    price: 2000,
    category: 'women',
    image: 'images/Zahidi Butt Pills.avif',
    alt: 'Zahidi Butt Pills',
    id: '23',
  },

  {
    name: 'Yoni Oil',
    price: 5000,
    category: 'general',
    image: 'images/Yoni Oil.avif',
    alt: 'Yoni Oil',
    id: '24',
  },

  {
    name: 'Man Power Powder',
    price: 8000,
    category: 'men',
    image: 'images/Man Power Powder.avif',
    alt: 'Man Power Powder',
    id: '25',
  },

  {
    name: 'Jedi Powder',
    price: 6000,
    category: 'general',
    image: 'images/Jedi Powder.avif',
    alt: 'Jedi Powder',
    id: '26',
  },

  {
    name: 'Weight Loss Syrup',
    price: 7000,
    category: 'general',
    image: 'images/Weight Loss Syrup.avif',
    alt: 'Weight Loss Syrup',
    id: '27',
  },

  {
    name: 'Upgraded Weight Gain Syrup',
    price: 8000,
    category: 'general',
    image: 'images/Weight Gain Syrup.avif',
    alt: 'Upgraded Weight Gain Syrup',
    id: '28',
  },

  {
    name: 'Dick Enlargement Powder',
    price: 7000,
    category: 'men',
    image: 'images/Dick Enlargement Powder.avif',
    alt: 'Dick Enlargement Powder',
    id: '29',
  },

  {
    name: 'Weight Gain Powder',
    price: 7000,
    category: 'general',
    image: 'images/Weight Gain Powder.avif',
    alt: 'Weight Gain Powder',
    id: '30',
  },

  {
    name: 'Butt & Hips Powder',
    price: 7000,
    category: 'women',
    image: 'images/Butt & Hips Powder.avif',
    alt: 'Butt & Hips Powder',
    id: '31',
  },

  {
    name: 'Sweetness & Wetness Powder',
    price: 5000,
    category: 'women',
    image: 'images/Sweetness & Wetness Powder.avif',
    alt: 'Sweetness & Wetness Powder',
    id: '32',
  },

  {
    name: 'Weight Loss Powder',
    price: 6000,
    category: 'general',
    image: 'images/Weight Loss Powder.avif',
    alt: 'Weight Loss Powder',
    id: '33',
  },

  {
    name: '1L Infection Flusher',
    price: 20000,
    category: 'general',
    image: 'images/1L Infection Flusher.avif',
    alt: '1L Infection Flusher',
    id: '34',
  },

  {
    name: 'Sugar Lumps',
    price: 1000,
    category: 'women',
    image: 'images/Sugar Lumps.avif',
    alt: 'Sugar Lumps',
    id: '35',
  },

  {
    name: 'Contraceptive Pills',
    price: 6000,
    category: 'women',
    image: 'images/Contraceptive Pills.avif',
    alt: 'Contraceptive Pills',
    id: '36',
  },

  {
    name: 'Butt & Hips Enlargement Pills',
    price: 4000,
    category: 'women',
    image: 'images/Butt & Hips Enlargement Pills.avif',
    alt: 'Butt & Hips Enlargement Pills',
    id: '37',
  },

  {
    name: 'Weight Loss Pills',
    price: 3000,
    category: 'general',
    image: 'images/Weight Loss Pills.avif',
    alt: 'Weight Loss Pills',
    id: '38',
  },

  {
    name: 'Flat Tummy Pills',
    price: 3000,
    category: 'general',
    image: 'images/Flat Tummy Pills.avif',
    alt: 'Flat Tummy Pills',
    id: '39',
  },

  {
    name: 'Slippery Elm Pills',
    price: 5000,
    category: 'women',
    image: 'images/Slippery Elm Pills.avif',
    alt: 'Slippery Elm Pills',
    id: '40',
  },

  {
    name: 'Dripping Pills',
    price: 4000,
    category: 'women',
    image: 'images/Dripping Pills.avif',
    alt: 'Dripping Pills',
    id: '41',
  },

  {
    name: 'Weight Gain Pills',
    price: 4000,
    category: 'general',
    image: 'images/Weight Gain Pills.avif',
    alt: 'Weight Gain Pills',
    id: '42',
  },

  {
    name: 'Breast Lifting Oil',
    price: 7000,
    category: 'women',
    image: 'images/Breast Lifting Oil.avif',
    alt: 'Breast Lifting Oil',
    id: '43',
  },

  {
    name: 'Butt & Hips Oil',
    price: 8000,
    category: 'women',
    image: 'images/Butt & Hips Oil.avif',
    alt: 'Butt & Hips Oil',
    id: '44',
  },

  {
    name: 'Flat Tummy Oil',
    price: 6000,
    category: 'general',
    image: 'images/Flat Tummy Oil.avif',
    alt: 'Flat Tummy Oil',
    id: '45',
  },

  {
    name: 'Infection Powder',
    price: 6500,
    category: 'general',
    image: 'images/Infection Powder.avif',
    alt: 'Infection Powder',
    id: '46',
  },

  {
    name: 'Sweetner Biscuit',
    price: 1500,
    category: 'women',
    image: 'images/Sweetner Biscuit.avif',
    alt: 'Sweetner Biscuit',
    id: '47',
  },
];

// GETTING THE PRODUCT CONTAINER FROM THE HTML DOCUMENT USING querySelector
const productCardContainer = document.querySelector('.productCardContainer');
// CREATING A VARIABLE FOR THE CART
const productCart = localStorage.getItem('cart') ? JSON.parse(localStorage.getItem('cart')) : [];
// CREATING A VARIABLE FOR THE CART CARD CONTAINER
const cartCardContainer = document.querySelector('.cartCardContainer');
// CREATING A VARIABLE FOR ORDER SUMMARY VALUES
const orderSummaryValue = document.querySelectorAll('.orderSummaryValue');
// CREATING A VARIABLE FOR THE CART ICON
const cartBtn = document.querySelector('.cartBtn');
// STORING A FUNCTION TO CART TO BECOME VISIBLE
const renderCart = () => {
  if (cartCardContainer) {
    // CLEARING THE CART CARD CONTAINER
    cartCardContainer.innerHTML = '';
    // CREATING A CONTAINER TO GET THE TOTAL VALUES OF THE ITEM IN THE CART
    let totalItems = 0;
    let totalPrice = 0;
    // RESETTING THE SUMMARY VALUES
    if (productCart.length === 0) {
      orderSummaryValue[0].textContent = '-';
      orderSummaryValue[1].textContent = '-';
      orderSummaryValue[2].textContent = '-';

      const emptyCartMessage = document.createElement('div');
      emptyCartMessage.classList.add('emptyCartMessage');
      const emptyCartImage = document.createElement('img');
      emptyCartImage.setAttribute('src', 'images/emptyCartImage.avif');
      emptyCartImage.setAttribute('alt', 'Empty Cart Image');
      emptyCartMessage.append(emptyCartImage);
      const emptyCartHeading = document.createElement('h3');
      emptyCartHeading.textContent = 'Your Cart Is Empty';
      emptyCartMessage.append(emptyCartHeading);
      const emptyCartDescription = document.createElement('p');
      emptyCartDescription.textContent =
        "Looks like you haven't added any products yet. Explore our wellness products and start shopping!";
      emptyCartMessage.append(emptyCartDescription);
      cartCardContainer.append(emptyCartMessage);
    }
    productCart.forEach((individualItem) => {
      // ADDING THE TOTAL ITEMS AND THE QUANTITTY OF ITEMS TOGETHER
      totalItems += individualItem.quantity;
      // ADDING THE VALUE OF THE TOTAL ITEMS TO THE FIRST ORDER SUMMARY VALUE
      orderSummaryValue[0].textContent = totalItems;
      // MULTIPLYING THE PRODUCT PRICE AGAINST THE QUANTITY AND STORING IT IN TOTAL PRICE
      totalPrice += individualItem.product.price * individualItem.quantity;
      // ADDING THE VALUE OF THE TOTAL PRICE TO THE SUBTOTAL PRICE AND FORMATTING IT INTO NGN CURRENCY
      orderSummaryValue[1].textContent = Intl.NumberFormat('en-NG', {
        style: 'currency',
        currency: 'NGN',
      }).format(totalPrice);
      // ADDING THE VALUE OF THE TOTAL PRICE TO THE TOTAL PRICE AND FORMATTING IT INTO NGN CURRENCY
      orderSummaryValue[2].textContent = Intl.NumberFormat('en-NG', {
        style: 'currency',
        currency: 'NGN',
      }).format(totalPrice);
      // CREATING A CONTAINER/CARD FOR THE INDIVIDUAL ITEMS
      const cartCard = document.createElement('div');
      // CREATING A CLASS FOR THE CARD
      cartCard.classList.add('cartCard');
      // CREATING AN IMAGE ELEMENT FOR THE INDIVIDAUL ITEMS
      const cartImage = document.createElement('img');
      // STORING THE IMAGE OF THE INDIVIDUAL ITEMS
      cartImage.setAttribute('src', individualItem.product.image);
      // APPENDING THE IMAGE TO THE CARD
      cartCard.append(cartImage);
      // CREATING A DIV FOR THE CART CONTENTS
      const cartCardContent = document.createElement('div');
      // GIVING THE CART CONTENT ITS OWN CLASS
      cartCardContent.classList.add('cartCardContent');
      // CREATING AN HEADING ELEMENT FOR THE INDIVIDUAL CARD ITEMS
      const cartName = document.createElement('h3');
      // ADDING THE PRODUCT NAME TO THE CARD ITEMS
      cartName.textContent = individualItem.product.name;
      // APPEND PRODUCT TO THE CARD
      cartCardContent.append(cartName);
      // CREATING A SPAN ELEMENT FOR THE PRICING OF THE CARD ITEMS
      const cartPrice = document.createElement('span');
      // ADDING THE PRICE AND ALSO FORMATTING THE CURRENCY FOR THE CARD ITEMS
      cartPrice.textContent = Intl.NumberFormat('en-NG', {
        style: 'currency',
        currency: 'NGN',
      }).format(individualItem.product.price);
      // APPENDING THE CART PRICE TO THE CART CARD
      cartCardContent.append(cartPrice);
      // CREATING A CONTAINER FOR QUANTITY CONTROLS
      const quantityControls = document.createElement('div');
      // ADDING A CLASS TO THE CONTAINER FOR STRUCTURING AND STYLING
      quantityControls.classList.add('quantityControls');
      // APPENDNG THE CONTAINER TO THE CARD
      cartCardContent.append(quantityControls);
      // CREATING THE MINUS (-) VALUE FOR QUANTITY REDUCTION WITH BUTTON
      const quantityReduction = document.createElement('button');
      // ADDING A CLASS TO THE REDUCTION BUTTON FOR ACCESSIBIBLITY
      quantityReduction.classList.add('quantityReduction');
      // SETTING THE MINUS VALUE WITH TEXTCONTENT
      quantityReduction.textContent = '-';
      // APPENDING THE QUANTITY REDUCTION TO THE CONTAINER
      quantityControls.append(quantityReduction);
      // CREATING A SPAN ELEMENT FOR THE QUANTITY VALUE
      const quantityValue = document.createElement('span');
      // ADDING THE QUANTITY FROM INDIVIDUAL ITEMS TO THE CONTAINER
      quantityValue.textContent = individualItem.quantity;
      // APPENDING THE QUANTITY TO THE CONTAINER
      quantityControls.append(quantityValue);
      // CREATING THE ADDITION (+) VALUE FOR QUANTITY ADDITION WITH BUTTON
      const quantityAddition = document.createElement('button');
      // ADDING A CLASS TO THE REDUCTION BUTTON FOR ACCESSIBIBLITY
      quantityAddition.classList.add('quantityAddition');
      //  SETTING THE ADDITION VALUE WITH TEXTCONTENT
      quantityAddition.textContent = '+';
      // APPENDING THE QUANTITY ADDITION TO THE CONTAINER
      quantityControls.append(quantityAddition);
      // CREATING A BUTTON ELEMENT FOR REMOVING CART ITEMS
      const removeButton = document.createElement('button');
      removeButton.classList.add('removeButton');
      // ADDING THE TEXT REMOVE TO THE BUTTON WITH TEXTCONTENT
      removeButton.textContent = 'Remove';
      // APPENDING IT TO THE CARD CONTAINER
      cartCardContent.append(removeButton);
      // GETTING THE CART CARD ID AND ASSIGNING THE INDIVIDUAL ITEM ID TO IT
      cartCard.dataset.id = individualItem.product.id;
      // GETTING A CLICK EVENT FOR THE QUANTITY REDUCTION BUTTON
      quantityReduction.addEventListener('click', () => {
        // REDUCING THE QUANTITY BY 1
        individualItem.quantity--;
        // ADDING A DOM MANIPULATION TO THE ITEM'S QUANTITY
        quantityValue.textContent = individualItem.quantity;
        // ADDING A CONDITION TO THE INDIVIDUAL ITEM
        if (individualItem.quantity === 0) {
          // GIVING A CONTAINER TO THE PRODUCT CART TO FIND THE CART ITEM YOU WANT TO EDIT
          const itemIndex = productCart.findIndex((cartItem) => {
            // GETTING CART ITEM TO BE EDITTED
            return cartItem.product.id === individualItem.product.id;
          });
          // SPLICNG THE CART ITEM OUT OF THE CART
          productCart.splice(itemIndex, 1);
        }
        // STORING THE INFORMATION TO LOCAL STORAGE
        localStorage.setItem('cart', JSON.stringify(productCart));
        // UPDATING THE CART BADGE
        updateCartBadge();
        // RENDERING IT TO THE CART
        renderCart();
      });
      // GETTING A CLICK EVENT FOR THE QUANTITY ADDITION BUTTON
      quantityAddition.addEventListener('click', () => {
        // ADDING THE QUANTITY OF THE PRODUCT BY 1
        individualItem.quantity++;
        // UPDATING THE VALUE
        quantityValue.textContent = individualItem.quantity;
        // STORING THE INFORMATION TO THE LOCAL STORAGE
        localStorage.setItem('cart', JSON.stringify(productCart));
        // UPDATING THE CART BADGE
        updateCartBadge();
        renderCart();
      });
      // ADD AN EVENT LISTENER TO THE REMOVE BUTTON
      removeButton.addEventListener('click', () => {
        // FIND THE INDEX OF THE ITEM WE WANT TO REMOVE
        const cartIndex = productCart.findIndex((cartItem) => {
          // COMPARE THE CART ITEM ID WITH THE CURRENT ITEM ID
          return cartItem.product.id === individualItem.product.id;
        });
        // REMOVE THE PRODUCT FROM THE CART
        productCart.splice(cartIndex, 1);
        // UPDATING THE CART BADGE
        updateCartBadge();
        // STORE THE INFORMATION TO THE LOCAL STORAGE
        localStorage.setItem('cart', JSON.stringify(productCart));
        // RENDER IT ON THE PAGE
        renderCart();
      });
      cartCard.append(cartCardContent);
      cartCardContainer.append(cartCard);
      console.log(productCart);
    });
    const cartButton = document.querySelector('.cartButton');
    cartButton.addEventListener('click', () => {
      if (productCart.length === 0) {
        showCartToast(
          'Your cart is empty. Please add items to your cart before proceeding to checkout.'
        );
      } else {
        window.location = 'checkout.html';
      }
    });
  }
};
renderCart();

// CREATING A VARAIBLE FOR THE CART ICON
let totalCart = 0;
// CREATING A FUNCTION FOR THE CART ICON
const updateCartBadge = () => {
  // RESET THE CART BADGE FIRST
  totalCart = 0;
  // LOOPING THROUGH THE CART ITEM'S QUANTITY
  productCart.forEach((cartItem) => {
    // ADDING THE TOTAL CART AND THE CART'S QUANTITY THEN ASSIGNING IT TO THE VARIABLE
    totalCart += cartItem.quantity;
  });
  // CREATING A VARIABLE TO CHECK FOR AN EXISTING BADGE
  const existingBadge = document.querySelector('.cartBadge');
  if (totalCart === 0) {
    if (existingBadge) {
      existingBadge.remove();
    }
    return;
  }
  // MAKING A CONDITION TO CREATE A BADGE IF ONE IS NOT ALREADY EXISTED
  if (existingBadge) {
    existingBadge.textContent = totalCart;
  } else {
    // CREATE A SPAN ELEMENT FOR THE BADGE
    const cartNumber = document.createElement('span');
    // ADDING A CLASS TO THE ELEMENT CREATED
    cartNumber.classList.add('cartBadge');
    // ADDING A DOM TO THE BADGE TO ACTUALLY DISPLAY THE TOTAL NUMBER IN THE CART
    cartNumber.textContent = totalCart;
    // APPENDING THE BADGE TO THE CART ICON
    cartBtn.append(cartNumber);
  }
};
updateCartBadge();

// CREATING AN ADD TO CART NOTIFICATION
const showCartToast = (updateMessage) => {
  // CREATING A CONTAINER FOR THE TOAST NOTIFICATION
  const cartToast = document.createElement('div');
  // ADDING A CLASS TO THE CONTAINER
  cartToast.classList.add('cartToast');
  // CREATING AN ELEMENT A PARAGRAPH ELEMENT FOR THE MESSAGE
  const cartMessage = document.createElement('p');
  // ADDING THE PARAMETER TO THE TEXTCONTENT OF THE PARAGRAPH ELEMENT
  cartMessage.textContent = updateMessage;
  // APPENDING THE MESSAGE TO THE CONTAINER
  cartToast.append(cartMessage);
  // APPENDING THE CART TOAST TO THE BODY OF THE DOCUMENT
  document.body.append(cartToast);
  // RUNNING THE ANIMATION BEFORE THE SCREEN REPAINT
  requestAnimationFrame(() => {
    // ADDING A CLASS TO THE VISIBLE STATE OF THE TOAST
    cartToast.classList.add('cartToastVisible');
  });
  // SETTING A TIMEOUT FOR THE CART TOAST
  setTimeout(() => {
    // REMOVING THE CART TOAST
    cartToast.remove();
    // SETTING IT AT 3 MILLISECONDS
  }, 3000);
};

// GETTING THE SEARCH BUTTON FROM THE DOCUMENT
const searchBtn = document.querySelector('.searchBtn');
searchBtn.addEventListener('click', () => {});

// CREATING A FUNCTION TO RENDER THE PRODUCTS
const renderProducts = (products) => {
  // CLEARING THE PRODUCT CARD CONTAINER BEFORE RENDERING THE PRODUCTS
  productCardContainer.innerHTML = '';
  products.forEach((product) => {
    // CREATING A CONTAINER FOR THE PRODUCT CARDS
    const productContainer = document.createElement('div');
    // STORING THE CATEGORY DATA FROM THE CARDS
    productContainer.dataset.category = product.category;
    // ADDING A CLASS TO THE CONTAINER
    productContainer.classList.add('productCard');
    // CREATING AN IMAGE FOR THE CARDS
    const productImage = document.createElement('img');
    // SETTING THE ATTRIBUTE FOR MY IMAGE
    productImage.setAttribute('src', product.image);
    // SETTING THE ATTRIBUTTE FOR THE ALTERNATIVE TEXT
    productImage.setAttribute('alt', product.alt);
    // APPENDING THE IMAGE TO THE PRODUCT CARD
    productContainer.append(productImage);
    // CREATING A CONTAINER FOR THE CONTENT OTHER THAN IMAGE
    const productContent = document.createElement('div');
    // GIVING THE CONTAINER A CLASS
    productContent.classList.add('productContent');
    // APPENDING THE CONTENT CONTAINER TO THE PRODUCT CONTAINER
    productContainer.append(productContent);
    // CREATING AN HEADING ELEMENT
    const productHeading = document.createElement('h3');
    // CALLING THE PRODUCT NAME FROM THE PRODUCT DATA USING TEXTCONTENT
    productHeading.textContent = product.name;
    // APPENDING THE HEADING TO THE CONTAINER
    productContent.append(productHeading);
    // CREATING A SPAN FOR THE PRICE
    const productPrice = document.createElement('span');
    // CALLING THE PRODUCT PRICE FROM THE PRODUCT DATA USING TEXTCONTENT AND FORMATING IT TO HAVE THE NIGERIAN LOCALE CURRENCY
    productPrice.textContent = Intl.NumberFormat('en-NG', {
      style: 'currency',
      currency: 'NGN',
    }).format(product.price);
    // APPENDING THE PRICE TO THE CONTAINER
    productContent.append(productPrice);
    // CREATING A BUTTON FOR ADD TO CART FUNCTION
    const productButton = document.createElement('button');
    // STORING THE PRODUCT NAME USING DATASET
    productButton.dataset.name = product.name;
    // ADDING SOME TO THE BUTTON USING TEXTCONTENT
    productButton.textContent = 'ADD TO CART';
    // ADDING A CLASS TO THE BUTTON
    productButton.classList.add('productButton');
    // APPENDING THE BUTTON TO THE CONTAINER
    productContent.append(productButton);
    // GETTING THE ID FROM PRODUCT DATA
    productButton.dataset.id = product.id;
    // LISTENING FOR CLICK EVENT ON PRODUCT BUTTON
    productButton.addEventListener('click', () => {
      // GETTING THE PRODUCT NAME USING DATASET
      const productName = productButton.dataset.name;
      // SETTING THE MESSAGE FOR ADD TO CART BUTTON
      const message = `Hello, I would like to order ${productName}`;
      // SETTING encodeURIComponent PROPERLY FOR THE URL
      const encodedMessage = encodeURIComponent(message);
      // STRUCTURING THE URL
      const whatsappUrl = `https://wa.me/2348061940981?text=${encodedMessage}`;
      // SETTING THE LOCATION OF THE URL
      // window.location = whatsappUrl;
      // STORING THE PRODUCT ID FROM PRODUCT DATA
      const productId = productButton.dataset.id;
      // FINDING THE PRODUCT
      const selectedProduct = productData.find((product) => {
        if (product.id === productId) {
          return product;
        }
      });
      // FINDING THE CART ITEM
      const existingCartItem = productCart.find((cartItem) => {
        if (cartItem.product.id === selectedProduct.id) {
          return cartItem;
        }
      });
      if (existingCartItem) {
        existingCartItem.quantity++;
      } else {
        const newCartItem = {
          product: selectedProduct,
          quantity: 1,
        };
        productCart.push(newCartItem);
      }
      localStorage.setItem('cart', JSON.stringify(productCart));
      updateCartBadge();
      showCartToast(`${productName} has been added to your cart`);
      renderCart();
    });
    // APPEND THE PRODUCT CONTAINER TO MAIN CONTAINER
    productCardContainer.append(productContainer);
  });
};

// GETTING THE SEARCH INPUT FROM THE DOCUMENT
const searchInput = document.querySelector('.searchInput');
// GETTING THE SEARCH QUERY FROM THE URL
const params = new URLSearchParams(window.location.search);
// STORING THE SEARCH QUERY IN A VARIABLE
const searchQuery = params.get('search');
// GIVING A CONDITION TO CHECK IF THE PRODUCT CARD CONTAINER EXISTS
if (productCardContainer) {
  // GIVING A CONDITION TO CHECK IF THE SEARCH QUERY EXISTS
  if (searchQuery) {
    // ADDING THE SEARCH QUERY TO THE SEARCH INPUT
    searchInput.value = searchQuery;
    // FILTERING THROUGH THE PRODUCT DATA TO GET THE PRODUCT NAME AND STORING THE RESULT
    const searchResults = productData.filter((product) => {
      // RETURNING THE PRODUCT NAME IN LOWERCASE AND CHECKING IF IT INCLUDES THE SEARCH QUERY ALSO IN LOWERCASE
      return product.name.toLowerCase().includes(searchQuery.toLowerCase());
    });
    // RENDERING THE SEARCH RESULTS
    renderProducts(searchResults);
    // RENDERING THE PRODUCTS IF THE SEARCH QUERY DOES NOT EXIST
  } else {
    renderProducts(productData);
  }
}

if (searchInput) {
  // GIVING AN EVENT LISTENER TO THE SEARCH INPUT
  searchInput.addEventListener('keydown', (input) => {
    // GIVING A CONDITION TO RUN ONCE ENTER KEY IS PRESSED
    if (input.key === 'Enter') {
      // STORING THE VALUE IN THE INPUT
      const getValue = searchInput.value;
      // GIVING A CONDITION TO CHECK IF THE INPUT IS EMPTY
      if (!getValue) {
        // ALERTING THE USER TO ENTER A PRODUCT NAME
        alert('Please enter a product name to search');
        // RETURNING THE FUNCTION TO STOP EXECUTION
        return;
      }
      // VALIDATING THE SEARCH QUERY AND REDIRECTING TO THE SHOP PAGE WITH THE SEARCH QUERY IN THE URL
      window.location = 'shop.html?search=' + getValue;
    }
  });

  // ADDING AN EVENT LISTENER TO THE SEARCH INPUT TO RENDER ALL PRODUCTS IF THE INPUT IS EMPTY
  searchInput.addEventListener('input', () => {
    // GIVING A CONDITION TO CHECK IF THE INPUT IS EMPTY
    if (searchInput.value === '') {
      // RENDERING ALL PRODUCTS
      renderProducts(productData);
    }
  });
}

// CHECKOUT PAGE JAVASCRIPT
// GETTING THE CHECKOUT PRODUCT CONTAINER FROM THE HTML DOCUMENT
const checkoutProductContainer = document.querySelector('.checkoutProductContainer');
// GETTING THE TOTAL AMOUNT ELEMENT FROM THE HTML DOCUMENT
const totalAmount = document.querySelector('.totalAmount');
// GETTING THE CHECKOUT CONTAINER INFORMATION ELEMENT FROM THE HTML DOCUMENT
const checkoutCustomerInformation = document.querySelector('.checkoutCustomerInformation');
// GETTING THE ORDER SUMMARY TEXT FROM THE HTML DOCUMENT
const orderSummaryHeading = document.querySelector('.orderSummaryHeading');
const totalPrice = document.querySelector('.totalPrice');
const checkoutContainer = document.querySelector('.checkoutContainer');
// GIVING A CONDITION TO CHECK IF THE CHECKOUT PRODUCT CONTAINER EXISTS
if (checkoutProductContainer) {
  // GIVING A CONDITION TO CHECK IF THE PRODUCT CART IS EMPTY
  if (productCart.length === 0) {
    // ADDING A CLASS TO THE EMPTY STATE CONTAINER
    checkoutContainer.classList.add('emptyCheckout');
    // REMOVING THE DISPLAY FROM THE TOTAL PRICE CONTAINER
    totalPrice.style.display = 'none';
    // CLEARING THE SUMMARY TEXT
    orderSummaryHeading.textContent = '';
    // CREATING A CONTAINER FOR THE EMPTY CHECKOUT MESSAGE
    const emptyCheckoutMessage = document.createElement('div');
    // ADDING A CLASS TO THE CONTAINER
    emptyCheckoutMessage.classList.add('emptyCheckoutMessage');
    // CREATING AN IMAGE ELEMENT FOR THE EMPTY CHECKOUT MESSAGE
    const emptyCheckoutImage = document.createElement('img');
    // SETTING THE ATTRIBUTE FOR THE IMAGE
    emptyCheckoutImage.setAttribute('src', 'images/Empty Checkout Image.avif');
    // SETTING THE ALTERNATIVE TEXT FOR THE IMAGE
    emptyCheckoutImage.setAttribute('alt', 'Empty Checkout Image');
    // APPENDING THE IMAGE TO THE EMPTY CHECKOUT MESSAGE CONTAINER
    emptyCheckoutMessage.append(emptyCheckoutImage);
    // CREATING A PARAGRAPH ELEMENT FOR THE EMPTY CHECKOUT MESSAGE
    const emptyCheckoutDescription = document.createElement('p');
    // ADDING THE TEXT TO THE PARAGRAPH ELEMENT
    emptyCheckoutDescription.textContent = "You haven't added anything to your cart";
    // APPENDING THE PARAGRAPH ELEMENT TO THE EMPTY CHECKOUT MESSAGE CONTAINER
    emptyCheckoutMessage.append(emptyCheckoutDescription);
    // APPENDING THE EMPTY CHECKOUT MESSAGE CONTAINER TO THE CHECKOUT PRODUCT CONTAINER
    checkoutProductContainer.append(emptyCheckoutMessage);
    // SETTING THE DISPLAY OF THE CHECKOUT CONTAINER INFORMATION TO NONE
    checkoutCustomerInformation.style.display = 'none';
    // GIVING A CONDITION TO CHECK IF THE PRODUCT CART IS NOT EMPTY
  } else {
    // LOOPING THROUGH THE PRODUCT CART TO RENDER THE CHECKOUT PRODUCTS
    productCart.forEach((checkoutItem) => {
      // CREATING A CONTAINER FOR THE CHECKOUT PRODUCT
      const checkoutProduct = document.createElement('div');
      // ADDING A CLASS TO THE CHECKOUT PRODUCT CONTAINER
      checkoutProduct.classList.add('checkoutProduct');
      // CREATING AN IMAGE ELEMENT FOR THE CHECKOUT PRODUCT
      const checkoutImage = document.createElement('img');
      // SETTING THE ATTRIBUTE FOR THE IMAGE
      checkoutImage.setAttribute('src', checkoutItem.product.image);
      // SETTING THE ALTERNATIVE TEXT FOR THE IMAGE
      checkoutImage.setAttribute('alt', checkoutItem.product.alt);
      // APPENDING THE IMAGE TO THE CHECKOUT PRODUCT CONTAINER
      checkoutProduct.append(checkoutImage);
      // CREATING A CONTAINER FOR THE CHECKOUT PRODUCT INFORMATION
      const productInfo = document.createElement('div');
      // ADDING A CLASS TO THE CHECKOUT PRODUCT INFORMATION CONTAINER
      productInfo.classList.add('productInfo');
      // CREATING AN HEADING ELEMENT FOR THE CHECKOUT PRODUCT NAME
      const checkoutName = document.createElement('h3');
      // ADDING THE CHECKOUT PRODUCT NAME TO THE HEADING ELEMENT
      checkoutName.textContent = checkoutItem.product.name;
      // APPENDING THE CHECKOUT PRODUCT NAME TO THE CHECKOUT PRODUCT INFORMATION CONTAINER
      productInfo.append(checkoutName);
      // CREATING A SPAN ELEMENT FOR THE CHECKOUT PRODUCT PRICE
      const checkoutPrice = document.createElement('span');
      // ADDING A CLASS TO THE CHECKOUT PRODUCT PRICE SPAN ELEMENT
      checkoutPrice.classList.add('checkoutPrice');
      // ADDING THE CHECKOUT PRODUCT PRICE TO THE SPAN ELEMENT AND FORMATTING IT TO NGN CURRENCY
      checkoutPrice.textContent = Intl.NumberFormat('en-NG', {
        style: 'currency',
        currency: 'NGN',
      }).format(checkoutItem.product.price);
      // APPENDING THE CHECKOUT PRODUCT PRICE TO THE CHECKOUT PRODUCT INFORMATION CONTAINER
      productInfo.append(checkoutPrice);
      // CREATING A SPAN ELEMENT FOR THE CHECKOUT PRODUCT QUANTITY
      const checkoutQuantity = document.createElement('span');
      // ADDING THE CHECKOUT PRODUCT QUANTITY TO THE SPAN ELEMENT
      checkoutQuantity.textContent = checkoutItem.quantity;
      // APPENDING THE CHECKOUT PRODUCT QUANTITY TO THE CHECKOUT PRODUCT INFORMATION CONTAINER
      productInfo.append(checkoutQuantity);
      // CREATING A SPAN ELEMENT FOR THE CHECKOUT PRODUCT SUBTOTAL
      const checkoutSubTotal = document.createElement('span');
      // ADDING A CLASS TO THE CHECKOUT PRODUCT SUBTOTAL SPAN ELEMENT
      checkoutSubTotal.classList.add('checkoutSubTotal');
      // ADDING THE CHECKOUT PRODUCT SUBTOTAL TO THE SPAN ELEMENT AND FORMATTING IT TO NGN CURRENCY
      checkoutSubTotal.textContent = Intl.NumberFormat('en-NG', {
        style: 'currency',
        currency: 'NGN',
        // MULTIPLYING THE CHECKOUT PRODUCT PRICE AGAINST THE CHECKOUT PRODUCT QUANTITY TO GET THE SUBTOTAL
      }).format(checkoutItem.product.price * checkoutItem.quantity);
      // APPENDING THE CHECKOUT PRODUCT SUBTOTAL TO THE CHECKOUT PRODUCT INFORMATION CONTAINER
      productInfo.append(checkoutSubTotal);
      // APPENDING THE CHECKOUT PRODUCT INFORMATION CONTAINER TO THE CHECKOUT PRODUCT CONTAINER
      checkoutProduct.append(productInfo);
      // APPENDING THE CHECKOUT PRODUCT CONTAINER TO THE CHECKOUT PRODUCT CONTAINER IN THE HTML DOCUMENT
      checkoutProductContainer.append(checkoutProduct);
    });
    // CALCULATING THE TOTAL PRICE OF THE CHECKOUT PRODUCTS AND FORMATTING IT TO NGN CURRENCY
    const totalPrice = productCart.reduce((accumulator, checkoutItem) => {
      return accumulator + checkoutItem.product.price * checkoutItem.quantity;
    }, 0);
    // ADDING THE TOTAL PRICE TO THE TOTAL AMOUNT ELEMENT AND FORMATTING IT TO NGN CURRENCY
    totalAmount.textContent = Intl.NumberFormat('en-NG', {
      style: 'currency',
      currency: 'NGN',
    }).format(totalPrice);
    // SETTING THE DISPLAY OF THE CHECKOUT CUSTOMER INFORMATION TO FLEX
    checkoutCustomerInformation.style.display = 'flex';
  }
}

// GETTING THE CUSTOMER FORM FROM THE HTML DOCUMENT
const customerForm = document.querySelector('.customerForm');
if (customerForm) {
  // GETTING THE CUSTOMER NAME, EMAIL, TELEPHONE AND ADDRESS FROM THE HTML DOCUMENT
  const name = document.querySelector('#name');
  const tel = document.querySelector('#tel');
  const address = document.querySelector('#address');
  const email = document.querySelector('#email');
  // GETTING THE NAME ERROR ELEMENT
  const nameError = name.parentElement.querySelector('.error');
  // GETTING THE TELEPHONE ERROR ELEMENT
  const telError = tel.parentElement.querySelector('.error');
  // GETTING THE ADDRESS ERROR ELEMENT
  const addressError = address.parentElement.querySelector('.error');
  // GETTING THE EMAIL ERROR ELEMENT
  const emailError = email.parentElement.querySelector('.error');
  const checkoutError = document.querySelector('.checkoutError');
  const paymentBtn = document.querySelector('.paymentBtn');
  // ADDING A FUNCTION TO ADD AND REMOVE A CLASS FOR INVALID AND VALID INPUTS
  const setInputError = (invalidInput) => {
    invalidInput.classList.add('inputError');
  };
  const clearInputError = (validInput) => {
    validInput.classList.remove('inputError');
  };
  const resetPaymentButton = () => {
    isProcessingPayment = false; // Reset the flag when payment processing is complete
    paymentBtn.disabled = false; // Enable the payment button
    paymentBtn.textContent = 'Pay Now'; // Reset button text to original state
  };
  let isProcessingPayment = false; // Flag to track if payment is being processed
  // ADDING AN EVENT LISTENER TO THE CUSTOMER FORM TO GET THE CUSTOMER INFORMATION
  customerForm.addEventListener('submit', async (submission) => {
    // PREVENTING THE DEFAULT BEHAVIOR OF THE FORM SUBMISSION
    submission.preventDefault();
    if (isProcessingPayment) {
      return; // Exit if payment is already being processed
    }
    // STORING THE CUSTOMER INFORMATION IN VARIABLES
    const nameValue = name.value;
    const telValue = tel.value;
    const addressValue = address.value.trim();
    const emailValue = email.value;
    // GIVING A CONDITION TO CHECK IF THE CUSTOMER INFORMATION IS EMPTY AND DISPLAYING AN ERROR MESSAGE
    if (nameValue === '') {
      nameError.textContent = 'Please enter your name';
      setInputError(name);
      // GIVING A CONDITION TO CHECK IF THE CUSTOMER INFORMATION IS EMPTY AND DISPLAYING AN ERROR MESSAGE
    } else if (emailValue === '') {
      emailError.textContent = 'Please enter your email address';
      setInputError(email);
      // GIVING A CONDITION TO CHECK IF THE CUSTOMER INFORMATION IS EMPTY AND DISPLAYING AN ERROR MESSAGE
    } else if (telValue === '') {
      telError.textContent = 'Please enter your phone number';
      setInputError(tel);
      // GIVING A CONDITION TO CHECK IF THE CUSTOMER INFORMATION IS EMPTY AND DISPLAYING AN ERROR MESSAGE
    } else if (addressValue === '') {
      addressError.textContent = 'Please enter your address';
      setInputError(address);
    } else {
      isProcessingPayment = true; // Set the flag to true when payment processing starts
      paymentBtn.disabled = true; // Disable the payment button to prevent multiple submissions
      paymentBtn.textContent = 'Processing Payment...'; // Update button text to indicate processing
      // CREATING A NEW OBJECT TO STORE THE CUSTOMERS INFO AND CART ITEMS FOR PAYMENT
      const orderData = {
        customerInformation: {
          name: nameValue,
          email: emailValue,
          tel: telValue,
          address: addressValue,
        },
        // CREATING A MAP ARRAY METHOD TO CREATE A NEW ARRAY FOR THE CART ITEMS
        items: productCart.map((cartItems) => {
          return {
            productId: cartItems.product.id,
            productQuantity: cartItems.quantity,
          };
        }),
      };
      console.log('ADDRESS BEING SUBMITTED:', JSON.stringify(addressValue));
      console.log(orderData.items);
      console.log(typeof orderData.items[0].productId);
      // Creating a variable to store the data fetched for the order data of the customer
      try {
        const payResponse = await fetch('/.netlify/functions/create-payment', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(orderData),
        });
        if (!payResponse.ok) {
          const payData = await payResponse.json();
          checkoutError.textContent =
            payData.message || "We couldn't start your payment. Please try again later";
          if (payData.code === 'PRE_INIT_FAILED' || payData.code === 'PAYMENT_INIT_FAILED') {
            resetPaymentButton();
          }
          return;
        }
        // Creating a variable that holds information about the payment response
        const payData = await payResponse.json();
        // // Validating the url to check if it exist, a string and it isn't empty or has whitespace
        if (
          !payData.authorizationUrl ||
          typeof payData.authorizationUrl !== 'string' ||
          !payData.authorizationUrl.trim()
        ) {
          checkoutError.textContent = "We couldn't prepare your payment. Please try again later.";
          if (payData.code === 'PAYMENT_INIT_FAILED' || payData.code === 'PRE_INIT_FAILED') {
            resetPaymentButton();
          } else {
            //Keep checkout locked because payment initialization is uncertain
          }
          return;
        }
        // Passing the checkout url into a variable
        const payDataUrl = new URL(payData.authorizationUrl);
        // Validating the url to check if it is a valid url and it is from paystack
        if (
          payDataUrl.protocol !== 'https:' ||
          payDataUrl.hostname !== 'checkout.paystack.com' ||
          payDataUrl.port
        ) {
          checkoutError.textContent = "We couldn't prepare your payment. Please try again later";
          return;
        }
        // Redirecting the page to the paystack page
        window.location.href = payDataUrl.href;
        // Catching any error the server throws
      } catch (error) {
        console.error('Error preparing payment:', error);
        checkoutError.textContent =
          'Something went wrong while preparing your payment. Please try again later.';
      }
    }
  });

  // ADDING AN EVENT LISTENER TO THE CUSTOMER NAME, TELEPHONE AND ADDRESS INPUTS TO CLEAR THE ERROR MESSAGE WHEN THE USER STARTS TYPING
  name.addEventListener('input', () => {
    nameError.textContent = '';
    clearInputError(name);
  });

  tel.addEventListener('input', () => {
    telError.textContent = '';
    clearInputError(tel);
  });

  address.addEventListener('input', () => {
    addressError.textContent = '';
    clearInputError(address);
  });

  email.addEventListener('input', () => {
    emailError.textContent = '';
    clearInputError(email);
  });
}

let formData;
let sendFormData;
const contactFormSection = document.querySelector('.contactFormSection');
const formFeedBack = document.querySelector('.formFeedBack');
const sendMessageBtn = document.querySelector('.sendMessageBtn');
if (contactFormSection) {
  contactFormSection.addEventListener('submit', async (event) => {
    event.preventDefault();
    sendMessageBtn.disabled = true;
    formFeedBack.classList.remove('success', 'formError');
    formFeedBack.textContent = '';
    try {
      formData = new FormData(contactFormSection);
      sendFormData = await fetch('/', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
        },
        body: new URLSearchParams(formData).toString(),
      });
      if (sendFormData.ok) {
        formFeedBack.classList.add('success');
        formFeedBack.textContent =
          "Thank you! Your message has been successfully sent. We'll get back to you soon.";
        contactFormSection.reset();
      } else {
        formFeedBack.classList.add('formError');
        formFeedBack.textContent = "Sorry, we couldn't send your message. Please try again later.";
      }
    } catch (error) {
      formFeedBack.classList.remove('success', 'formError');
      formFeedBack.classList.add('formError');
      formFeedBack.textContent =
        "Due to a connection failure, we couldn't send your message. Please try again later.";
    } finally {
      sendMessageBtn.disabled = false;
    }
  });
}
