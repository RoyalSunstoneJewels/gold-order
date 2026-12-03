import { db } from "./firebase-config.js";
import {
  ref,
  set,
  push,
  onValue
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-database.js";

const DEFAULT_BATCH_COUNT = 25;
const DEFAULT_BATCH_PROFIT = 500;
const DEFAULT_TEST_CREDIT = 10000;
const NEW_USER_STARTING_BALANCE = 0;

const PAYMENT_METHODS = [
  { value: "bkash", label: "bKash" },
  { value: "nagad", label: "Nagad" },
  { value: "rocket", label: "Rocket" },
  { value: "upay", label: "Upay" },
  { value: "bank", label: "Bank" }
];

const DEFAULT_PRODUCTS = [
  { id: "rs-1", name: "Royal Sunstone Piece #1", category: "Bracelets", price: 310, reviews: "1,420 Reviews", tag: "SIGNATURE", image: "./images/product-1.jpg", description: "Handcrafted sunstone fine jewelry piece #1." },
  { id: "rs-2", name: "Royal Sunstone Piece #2", category: "Necklaces", price: 325, reviews: "1,465 Reviews", tag: "NEW ARRIVAL", image: "./images/product-2.jpg", description: "Handcrafted sunstone fine jewelry piece #2." },
  { id: "rs-3", name: "Royal Sunstone Piece #3", category: "Earrings", price: 340, reviews: "1,510 Reviews", tag: "BESTSELLER", image: "./images/product-3.jpg", description: "Handcrafted sunstone fine jewelry piece #3." },
  { id: "rs-4", name: "Royal Sunstone Piece #4", category: "Rings", price: 355, reviews: "1,555 Reviews", tag: "LIMITED", image: "./images/product-4.jpg", description: "Handcrafted sunstone fine jewelry piece #4." },
  { id: "rs-5", name: "Royal Sunstone Piece #5", category: "Bracelets", price: 370, reviews: "1,600 Reviews", tag: "SIGNATURE", image: "./images/product-5.jpg", description: "Handcrafted sunstone fine jewelry piece #5." },
  { id: "rs-6", name: "Royal Sunstone Piece #6", category: "Necklaces", price: 385, reviews: "1,645 Reviews", tag: "NEW ARRIVAL", image: "./images/product-6.jpg", description: "Handcrafted sunstone fine jewelry piece #6." },
  { id: "rs-7", name: "Royal Sunstone Piece #7", category: "Earrings", price: 400, reviews: "1,690 Reviews", tag: "BESTSELLER", image: "./images/product-7.jpg", description: "Handcrafted sunstone fine jewelry piece #7." },
  { id: "rs-8", name: "Royal Sunstone Piece #8", category: "Rings", price: 415, reviews: "1,735 Reviews", tag: "LIMITED", image: "./images/product-8.jpg", description: "Handcrafted sunstone fine jewelry piece #8." },
  { id: "rs-9", name: "Royal Sunstone Piece #9", category: "Bracelets", price: 430, reviews: "1,780 Reviews", tag: "SIGNATURE", image: "./images/product-9.jpg", description: "Handcrafted sunstone fine jewelry piece #9." },
  { id: "rs-10", name: "Royal Sunstone Piece #10", category: "Necklaces", price: 445, reviews: "1,825 Reviews", tag: "NEW ARRIVAL", image: "./images/product-10.jpg", description: "Handcrafted sunstone fine jewelry piece #10." },
  { id: "rs-11", name: "Royal Sunstone Piece #11", category: "Earrings", price: 460, reviews: "1,870 Reviews", tag: "BESTSELLER", image: "./images/product-11.jpg", description: "Handcrafted sunstone fine jewelry piece #11." },
  { id: "rs-12", name: "Royal Sunstone Piece #12", category: "Rings", price: 475, reviews: "1,915 Reviews", tag: "LIMITED", image: "./images/product-12.jpg", description: "Handcrafted sunstone fine jewelry piece #12." },
  { id: "rs-13", name: "Royal Sunstone Piece #13", category: "Bracelets", price: 490, reviews: "1,960 Reviews", tag: "SIGNATURE", image: "./images/product-13.jpg", description: "Handcrafted sunstone fine jewelry piece #13." },
  { id: "rs-14", name: "Royal Sunstone Piece #14", category: "Necklaces", price: 505, reviews: "2,005 Reviews", tag: "NEW ARRIVAL", image: "./images/product-14.jpg", description: "Handcrafted sunstone fine jewelry piece #14." },
  { id: "rs-15", name: "Royal Sunstone Piece #15", category: "Earrings", price: 520, reviews: "2,050 Reviews", tag: "BESTSELLER", image: "./images/product-15.jpg", description: "Handcrafted sunstone fine jewelry piece #15." },
  { id: "rs-16", name: "Royal Sunstone Piece #16", category: "Rings", price: 535, reviews: "2,095 Reviews", tag: "LIMITED", image: "./images/product-16.jpg", description: "Handcrafted sunstone fine jewelry piece #16." },
  { id: "rs-17", name: "Royal Sunstone Piece #17", category: "Bracelets", price: 550, reviews: "2,140 Reviews", tag: "SIGNATURE", image: "./images/product-17.jpg", description: "Handcrafted sunstone fine jewelry piece #17." },
  { id: "rs-18", name: "Royal Sunstone Piece #18", category: "Necklaces", price: 565, reviews: "2,185 Reviews", tag: "NEW ARRIVAL", image: "./images/product-18.jpg", description: "Handcrafted sunstone fine jewelry piece #18." },
  { id: "rs-19", name: "Royal Sunstone Piece #19", category: "Earrings", price: 580, reviews: "2,230 Reviews", tag: "BESTSELLER", image: "./images/product-19.jpg", description: "Handcrafted sunstone fine jewelry piece #19." },
  { id: "rs-20", name: "Royal Sunstone Piece #20", category: "Rings", price: 595, reviews: "2,275 Reviews", tag: "LIMITED", image: "./images/product-20.jpg", description: "Handcrafted sunstone fine jewelry piece #20." },
  { id: "rs-21", name: "Royal Sunstone Piece #21", category: "Bracelets", price: 610, reviews: "2,320 Reviews", tag: "SIGNATURE", image: "./images/product-21.jpg", description: "Handcrafted sunstone fine jewelry piece #21." },
  { id: "rs-22", name: "Royal Sunstone Piece #22", category: "Necklaces", price: 625, reviews: "2,365 Reviews", tag: "NEW ARRIVAL", image: "./images/product-22.jpg", description: "Handcrafted sunstone fine jewelry piece #22." },
  { id: "rs-23", name: "Royal Sunstone Piece #23", category: "Earrings", price: 640, reviews: "2,410 Reviews", tag: "BESTSELLER", image: "./images/product-23.jpg", description: "Handcrafted sunstone fine jewelry piece #23." },
  { id: "rs-24", name: "Royal Sunstone Piece #24", category: "Rings", price: 655, reviews: "2,455 Reviews", tag: "LIMITED", image: "./images/product-24.jpg", description: "Handcrafted sunstone fine jewelry piece #24." },
  { id: "rs-25", name: "Royal Sunstone Piece #25", category: "Bracelets", price: 670, reviews: "2,500 Reviews", tag: "SIGNATURE", image: "./images/product-25.jpg", description: "Handcrafted sunstone fine jewelry piece #25." },
  { id: "rs-26", name: "Royal Sunstone Piece #26", category: "Necklaces", price: 685, reviews: "2,545 Reviews", tag: "NEW ARRIVAL", image: "./images/product-26.jpg", description: "Handcrafted sunstone fine jewelry piece #26." },
  { id: "rs-27", name: "Royal Sunstone Piece #27", category: "Earrings", price: 700, reviews: "2,590 Reviews", tag: "BESTSELLER", image: "./images/product-27.jpg", description: "Handcrafted sunstone fine jewelry piece #27." },
  { id: "rs-28", name: "Royal Sunstone Piece #28", category: "Rings", price: 715, reviews: "2,635 Reviews", tag: "LIMITED", image: "./images/product-28.jpg", description: "Handcrafted sunstone fine jewelry piece #28." },
  { id: "rs-29", name: "Royal Sunstone Piece #29", category: "Bracelets", price: 730, reviews: "2,680 Reviews", tag: "SIGNATURE", image: "./images/product-29.jpg", description: "Handcrafted sunstone fine jewelry piece #29." },
  { id: "rs-30", name: "Royal Sunstone Piece #30", category: "Necklaces", price: 745, reviews: "2,725 Reviews", tag: "NEW ARRIVAL", image: "./images/product-30.jpg", description: "Handcrafted sunstone fine jewelry piece #30." },
  { id: "rs-31", name: "Royal Sunstone Piece #31", category: "Earrings", price: 760, reviews: "2,770 Reviews", tag: "BESTSELLER", image: "./images/product-31.jpg", description: "Handcrafted sunstone fine jewelry piece #31." },
  { id: "rs-32", name: "Royal Sunstone Piece #32", category: "Rings", price: 775, reviews: "2,815 Reviews", tag: "LIMITED", image: "./images/product-32.jpg", description: "Handcrafted sunstone fine jewelry piece #32." },
  { id: "rs-33", name: "Royal Sunstone Piece #33", category: "Bracelets", price: 790, reviews: "2,860 Reviews", tag: "SIGNATURE", image: "./images/product-33.jpg", description: "Handcrafted sunstone fine jewelry piece #33." },
  { id: "rs-34", name: "Royal Sunstone Piece #34", category: "Necklaces", price: 805, reviews: "2,905 Reviews", tag: "NEW ARRIVAL", image: "./images/product-34.jpg", description: "Handcrafted sunstone fine jewelry piece #34." },
  { id: "rs-35", name: "Royal Sunstone Piece #35", category: "Earrings", price: 820, reviews: "2,950 Reviews", tag: "BESTSELLER", image: "./images/product-35.jpg", description: "Handcrafted sunstone fine jewelry piece #35." },
  { id: "rs-36", name: "Royal Sunstone Piece #36", category: "Rings", price: 835, reviews: "2,995 Reviews", tag: "LIMITED", image: "./images/product-36.jpg", description: "Handcrafted sunstone fine jewelry piece #36." },
  { id: "rs-37", name: "Royal Sunstone Piece #37", category: "Bracelets", price: 850, reviews: "3,040 Reviews", tag: "SIGNATURE", image: "./images/product-37.jpg", description: "Handcrafted sunstone fine jewelry piece #37." },
  { id: "rs-38", name: "Royal Sunstone Piece #38", category: "Necklaces", price: 865, reviews: "3,085 Reviews", tag: "NEW ARRIVAL", image: "./images/product-38.jpg", description: "Handcrafted sunstone fine jewelry piece #38." },
  { id: "rs-39", name: "Royal Sunstone Piece #39", category: "Earrings", price: 880, reviews: "3,130 Reviews", tag: "BESTSELLER", image: "./images/product-39.jpg", description: "Handcrafted sunstone fine jewelry piece #39." },
  { id: "rs-40", name: "Royal Sunstone Piece #40", category: "Rings", price: 895, reviews: "3,175 Reviews", tag: "LIMITED", image: "./images/product-40.jpg", description: "Handcrafted sunstone fine jewelry piece #40." },
  { id: "rs-41", name: "Royal Sunstone Piece #41", category: "Bracelets", price: 910, reviews: "3,220 Reviews", tag: "SIGNATURE", image: "./images/product-41.jpg", description: "Handcrafted sunstone fine jewelry piece #41." },
  { id: "rs-42", name: "Royal Sunstone Piece #42", category: "Necklaces", price: 925, reviews: "3,265 Reviews", tag: "NEW ARRIVAL", image: "./images/product-42.jpg", description: "Handcrafted sunstone fine jewelry piece #42." },
  { id: "rs-43", name: "Royal Sunstone Piece #43", category: "Earrings", price: 940, reviews: "3,310 Reviews", tag: "BESTSELLER", image: "./images/product-43.jpg", description: "Handcrafted sunstone fine jewelry piece #43." },
  { id: "rs-44", name: "Royal Sunstone Piece #44", category: "Rings", price: 955, reviews: "3,355 Reviews", tag: "LIMITED", image: "./images/product-44.jpg", description: "Handcrafted sunstone fine jewelry piece #44." },
  { id: "rs-45", name: "Royal Sunstone Piece #45", category: "Bracelets", price: 970, reviews: "3,400 Reviews", tag: "SIGNATURE", image: "./images/product-45.jpg", description: "Handcrafted sunstone fine jewelry piece #45." },
  { id: "rs-46", name: "Royal Sunstone Piece #46", category: "Necklaces", price: 985, reviews: "3,445 Reviews", tag: "NEW ARRIVAL", image: "./images/product-46.jpg", description: "Handcrafted sunstone fine jewelry piece #46." },
  { id: "rs-47", name: "Royal Sunstone Piece #47", category: "Earrings", price: 1000, reviews: "3,490 Reviews", tag: "BESTSELLER", image: "./images/product-47.jpg", description: "Handcrafted sunstone fine jewelry piece #47." },
  { id: "rs-48", name: "Royal Sunstone Piece #48", category: "Rings", price: 1015, reviews: "3,535 Reviews", tag: "LIMITED", image: "./images/product-48.jpg", description: "Handcrafted sunstone fine jewelry piece #48." },
  { id: "rs-49", name: "Royal Sunstone Piece #49", category: "Bracelets", price: 1030, reviews: "3,580 Reviews", tag: "SIGNATURE", image: "./images/product-49.jpg", description: "Handcrafted sunstone fine jewelry piece #49." },
  { id: "rs-50", name: "Royal Sunstone Piece #50", category: "Necklaces", price: 1045, reviews: "3,625 Reviews", tag: "NEW ARRIVAL", image: "./images/product-50.jpg", description: "Handcrafted sunstone fine jewelry piece #50." },
  { id: "rs-51", name: "Royal Sunstone Piece #51", category: "Earrings", price: 1060, reviews: "3,670 Reviews", tag: "BESTSELLER", image: "./images/product-51.jpg", description: "Handcrafted sunstone fine jewelry piece #51." },
  { id: "rs-52", name: "Royal Sunstone Piece #52", category: "Rings", price: 1075, reviews: "3,715 Reviews", tag: "LIMITED", image: "./images/product-52.jpg", description: "Handcrafted sunstone fine jewelry piece #52." },
  { id: "rs-53", name: "Royal Sunstone Piece #53", category: "Bracelets", price: 1090, reviews: "3,760 Reviews", tag: "SIGNATURE", image: "./images/product-53.jpg", description: "Handcrafted sunstone fine jewelry piece #53." },
  { id: "rs-54", name: "Royal Sunstone Piece #54", category: "Necklaces", price: 1105, reviews: "3,805 Reviews", tag: "NEW ARRIVAL", image: "./images/product-54.jpg", description: "Handcrafted sunstone fine jewelry piece #54." },
  { id: "rs-55", name: "Royal Sunstone Piece #55", category: "Earrings", price: 1120, reviews: "3,850 Reviews", tag: "BESTSELLER", image: "./images/product-55.jpg", description: "Handcrafted sunstone fine jewelry piece #55." },
  { id: "rs-56", name: "Royal Sunstone Piece #56", category: "Rings", price: 1135, reviews: "3,895 Reviews", tag: "LIMITED", image: "./images/product-56.jpg", description: "Handcrafted sunstone fine jewelry piece #56." },
  { id: "rs-57", name: "Royal Sunstone Piece #57", category: "Bracelets", price: 1150, reviews: "3,940 Reviews", tag: "SIGNATURE", image: "./images/product-57.jpg", description: "Handcrafted sunstone fine jewelry piece #57." },
  { id: "rs-58", name: "Royal Sunstone Piece #58", category: "Necklaces", price: 1165, reviews: "3,985 Reviews", tag: "NEW ARRIVAL", image: "./images/product-58.jpg", description: "Handcrafted sunstone fine jewelry piece #58." },
  { id: "rs-59", name: "Royal Sunstone Piece #59", category: "Earrings", price: 1180, reviews: "4,030 Reviews", tag: "BESTSELLER", image: "./images/product-59.jpg", description: "Handcrafted sunstone fine jewelry piece #59." },
  { id: "rs-60", name: "Royal Sunstone Piece #60", category: "Rings", price: 1195, reviews: "4,075 Reviews", tag: "LIMITED", image: "./images/product-60.jpg", description: "Handcrafted sunstone fine jewelry piece #60." },
  { id: "rs-61", name: "Royal Sunstone Piece #61", category: "Bracelets", price: 1210, reviews: "4,120 Reviews", tag: "SIGNATURE", image: "./images/product-61.jpg", description: "Handcrafted sunstone fine jewelry piece #61." },
  { id: "rs-62", name: "Royal Sunstone Piece #62", category: "Necklaces", price: 1225, reviews: "4,165 Reviews", tag: "NEW ARRIVAL", image: "./images/product-62.jpg", description: "Handcrafted sunstone fine jewelry piece #62." },
  { id: "rs-63", name: "Royal Sunstone Piece #63", category: "Earrings", price: 1240, reviews: "4,210 Reviews", tag: "BESTSELLER", image: "./images/product-63.jpg", description: "Handcrafted sunstone fine jewelry piece #63." },
  { id: "rs-64", name: "Royal Sunstone Piece #64", category: "Rings", price: 1255, reviews: "4,255 Reviews", tag: "LIMITED", image: "./images/product-64.jpg", description: "Handcrafted sunstone fine jewelry piece #64." },
  { id: "rs-65", name: "Royal Sunstone Piece #65", category: "Bracelets", price: 1270, reviews: "4,300 Reviews", tag: "SIGNATURE", image: "./images/product-65.jpg", description: "Handcrafted sunstone fine jewelry piece #65." },
  { id: "rs-66", name: "Royal Sunstone Piece #66", category: "Necklaces", price: 1285, reviews: "4,345 Reviews", tag: "NEW ARRIVAL", image: "./images/product-66.jpg", description: "Handcrafted sunstone fine jewelry piece #66." },
  { id: "rs-67", name: "Royal Sunstone Piece #67", category: "Earrings", price: 1300, reviews: "4,390 Reviews", tag: "BESTSELLER", image: "./images/product-67.jpg", description: "Handcrafted sunstone fine jewelry piece #67." },
  { id: "rs-68", name: "Royal Sunstone Piece #68", category: "Rings", price: 1315, reviews: "4,435 Reviews", tag: "LIMITED", image: "./images/product-68.jpg", description: "Handcrafted sunstone fine jewelry piece #68." },
  { id: "rs-69", name: "Royal Sunstone Piece #69", category: "Bracelets", price: 1330, reviews: "4,480 Reviews", tag: "SIGNATURE", image: "./images/product-69.jpg", description: "Handcrafted sunstone fine jewelry piece #69." },
  { id: "rs-70", name: "Royal Sunstone Piece #70", category: "Necklaces", price: 1345, reviews: "4,525 Reviews", tag: "NEW ARRIVAL", image: "./images/product-70.jpg", description: "Handcrafted sunstone fine jewelry piece #70." },
  { id: "rs-71", name: "Royal Sunstone Piece #71", category: "Earrings", price: 1360, reviews: "4,570 Reviews", tag: "BESTSELLER", image: "./images/product-71.jpg", description: "Handcrafted sunstone fine jewelry piece #71." },
  { id: "rs-72", name: "Royal Sunstone Piece #72", category: "Rings", price: 1375, reviews: "4,615 Reviews", tag: "LIMITED", image: "./images/product-72.jpg", description: "Handcrafted sunstone fine jewelry piece #72." },
  { id: "rs-73", name: "Royal Sunstone Piece #73", category: "Bracelets", price: 1390, reviews: "4,660 Reviews", tag: "SIGNATURE", image: "./images/product-73.jpg", description: "Handcrafted sunstone fine jewelry piece #73." },
  { id: "rs-74", name: "Royal Sunstone Piece #74", category: "Necklaces", price: 1405, reviews: "4,705 Reviews", tag: "NEW ARRIVAL", image: "./images/product-74.jpg", description: "Handcrafted sunstone fine jewelry piece #74." },
  { id: "rs-75", name: "Royal Sunstone Piece #75", category: "Earrings", price: 1420, reviews: "4,750 Reviews", tag: "BESTSELLER", image: "./images/product-75.jpg", description: "Handcrafted sunstone fine jewelry piece #75." },
  { id: "rs-76", name: "Royal Sunstone Piece #76", category: "Rings", price: 1435, reviews: "4,795 Reviews", tag: "LIMITED", image: "./images/product-76.jpg", description: "Handcrafted sunstone fine jewelry piece #76." },
  { id: "rs-77", name: "Royal Sunstone Piece #77", category: "Bracelets", price: 1450, reviews: "4,840 Reviews", tag: "SIGNATURE", image: "./images/product-77.jpg", description: "Handcrafted sunstone fine jewelry piece #77." },
  { id: "rs-78", name: "Royal Sunstone Piece #78", category: "Necklaces", price: 1465, reviews: "4,885 Reviews", tag: "NEW ARRIVAL", image: "./images/product-78.jpg", description: "Handcrafted sunstone fine jewelry piece #78." },
  { id: "rs-79", name: "Royal Sunstone Piece #79", category: "Earrings", price: 1480, reviews: "4,930 Reviews", tag: "BESTSELLER", image: "./images/product-79.jpg", description: "Handcrafted sunstone fine jewelry piece #79." },
  { id: "rs-80", name: "Royal Sunstone Piece #80", category: "Rings", price: 1495, reviews: "4,975 Reviews", tag: "LIMITED", image: "./images/product-80.jpg", description: "Handcrafted sunstone fine jewelry piece #80." },
  { id: "rs-81", name: "Royal Sunstone Piece #81", category: "Bracelets", price: 1510, reviews: "5,020 Reviews", tag: "SIGNATURE", image: "./images/product-81.jpg", description: "Handcrafted sunstone fine jewelry piece #81." },
  { id: "rs-82", name: "Royal Sunstone Piece #82", category: "Necklaces", price: 1525, reviews: "5,065 Reviews", tag: "NEW ARRIVAL", image: "./images/product-82.jpg", description: "Handcrafted sunstone fine jewelry piece #82." },
  { id: "rs-83", name: "Royal Sunstone Piece #83", category: "Earrings", price: 1540, reviews: "5,110 Reviews", tag: "BESTSELLER", image: "./images/product-83.jpg", description: "Handcrafted sunstone fine jewelry piece #83." },
  { id: "rs-84", name: "Royal Sunstone Piece #84", category: "Rings", price: 1555, reviews: "5,155 Reviews", tag: "LIMITED", image: "./images/product-84.jpg", description: "Handcrafted sunstone fine jewelry piece #84." },
  { id: "rs-85", name: "Royal Sunstone Piece #85", category: "Bracelets", price: 1570, reviews: "5,200 Reviews", tag: "SIGNATURE", image: "./images/product-85.jpg", description: "Handcrafted sunstone fine jewelry piece #85." },
  { id: "rs-86", name: "Royal Sunstone Piece #86", category: "Necklaces", price: 1585, reviews: "5,245 Reviews", tag: "NEW ARRIVAL", image: "./images/product-86.jpg", description: "Handcrafted sunstone fine jewelry piece #86." },
  { id: "rs-87", name: "Royal Sunstone Piece #87", category: "Earrings", price: 1600, reviews: "5,290 Reviews", tag: "BESTSELLER", image: "./images/product-87.jpg", description: "Handcrafted sunstone fine jewelry piece #87." },
  { id: "rs-88", name: "Royal Sunstone Piece #88", category: "Rings", price: 1615, reviews: "5,335 Reviews", tag: "LIMITED", image: "./images/product-88.jpg", description: "Handcrafted sunstone fine jewelry piece #88." },
  { id: "rs-89", name: "Royal Sunstone Piece #89", category: "Bracelets", price: 1630, reviews: "5,380 Reviews", tag: "SIGNATURE", image: "./images/product-89.jpg", description: "Handcrafted sunstone fine jewelry piece #89." },
  { id: "rs-90", name: "Royal Sunstone Piece #90", category: "Necklaces", price: 1645, reviews: "5,425 Reviews", tag: "NEW ARRIVAL", image: "./images/product-90.jpg", description: "Handcrafted sunstone fine jewelry piece #90." },
  { id: "rs-91", name: "Royal Sunstone Piece #91", category: "Earrings", price: 1660, reviews: "5,470 Reviews", tag: "BESTSELLER", image: "./images/product-91.jpg", description: "Handcrafted sunstone fine jewelry piece #91." },
  { id: "rs-92", name: "Royal Sunstone Piece #92", category: "Rings", price: 1675, reviews: "5,515 Reviews", tag: "LIMITED", image: "./images/product-92.jpg", description: "Handcrafted sunstone fine jewelry piece #92." },
  { id: "rs-93", name: "Royal Sunstone Piece #93", category: "Bracelets", price: 1690, reviews: "5,560 Reviews", tag: "SIGNATURE", image: "./images/product-93.jpg", description: "Handcrafted sunstone fine jewelry piece #93." },
  { id: "rs-94", name: "Royal Sunstone Piece #94", category: "Necklaces", price: 1705, reviews: "5,605 Reviews", tag: "NEW ARRIVAL", image: "./images/product-94.jpg", description: "Handcrafted sunstone fine jewelry piece #94." },
  { id: "rs-95", name: "Royal Sunstone Piece #95", category: "Earrings", price: 1720, reviews: "5,650 Reviews", tag: "BESTSELLER", image: "./images/product-95.jpg", description: "Handcrafted sunstone fine jewelry piece #95." },
  { id: "rs-96", name: "Royal Sunstone Piece #96", category: "Rings", price: 1735, reviews: "5,695 Reviews", tag: "LIMITED", image: "./images/product-96.jpg", description: "Handcrafted sunstone fine jewelry piece #96." },
  { id: "rs-97", name: "Royal Sunstone Piece #97", category: "Bracelets", price: 1750, reviews: "5,740 Reviews", tag: "SIGNATURE", image: "./images/product-97.jpg", description: "Handcrafted sunstone fine jewelry piece #97." },
  { id: "rs-98", name: "Royal Sunstone Piece #98", category: "Necklaces", price: 1765, reviews: "5,785 Reviews", tag: "NEW ARRIVAL", image: "./images/product-98.jpg", description: "Handcrafted sunstone fine jewelry piece #98." },
  { id: "rs-99", name: "Royal Sunstone Piece #99", category: "Earrings", price: 1780, reviews: "5,830 Reviews", tag: "BESTSELLER", image: "./images/product-99.jpg", description: "Handcrafted sunstone fine jewelry piece #99." },
  { id: "rs-100", name: "Royal Sunstone Piece #100", category: "Rings", price: 1795, reviews: "5,875 Reviews", tag: "LIMITED", image: "./images/product-100.jpg", description: "Handcrafted sunstone fine jewelry piece #100." },
  { id: "rs-101", name: "Royal Sunstone Piece #101", category: "Bracelets", price: 1810, reviews: "5,920 Reviews", tag: "SIGNATURE", image: "./images/product-101.jpg", description: "Handcrafted sunstone fine jewelry piece #101." },
  { id: "rs-102", name: "Royal Sunstone Piece #102", category: "Necklaces", price: 1825, reviews: "5,965 Reviews", tag: "NEW ARRIVAL", image: "./images/product-102.jpg", description: "Handcrafted sunstone fine jewelry piece #102." },
  { id: "rs-103", name: "Royal Sunstone Piece #103", category: "Earrings", price: 1840, reviews: "6,010 Reviews", tag: "BESTSELLER", image: "./images/product-103.jpg", description: "Handcrafted sunstone fine jewelry piece #103." },
  { id: "rs-104", name: "Royal Sunstone Piece #104", category: "Rings", price: 1855, reviews: "6,055 Reviews", tag: "LIMITED", image: "./images/product-104.jpg", description: "Handcrafted sunstone fine jewelry piece #104." },
  { id: "rs-105", name: "Royal Sunstone Piece #105", category: "Bracelets", price: 1870, reviews: "6,100 Reviews", tag: "SIGNATURE", image: "./images/product-105.jpg", description: "Handcrafted sunstone fine jewelry piece #105." },
  { id: "rs-106", name: "Royal Sunstone Piece #106", category: "Necklaces", price: 1885, reviews: "6,145 Reviews", tag: "NEW ARRIVAL", image: "./images/product-106.jpg", description: "Handcrafted sunstone fine jewelry piece #106." },
  { id: "rs-107", name: "Royal Sunstone Piece #107", category: "Earrings", price: 1900, reviews: "6,190 Reviews", tag: "BESTSELLER", image: "./images/product-107.jpg", description: "Handcrafted sunstone fine jewelry piece #107." },
  { id: "rs-108", name: "Royal Sunstone Piece #108", category: "Rings", price: 1915, reviews: "6,235 Reviews", tag: "LIMITED", image: "./images/product-108.jpg", description: "Handcrafted sunstone fine jewelry piece #108." },
  { id: "rs-109", name: "Royal Sunstone Piece #109", category: "Bracelets", price: 1930, reviews: "6,280 Reviews", tag: "SIGNATURE", image: "./images/product-109.jpg", description: "Handcrafted sunstone fine jewelry piece #109." },
  { id: "rs-110", name: "Royal Sunstone Piece #110", category: "Necklaces", price: 1945, reviews: "6,325 Reviews", tag: "NEW ARRIVAL", image: "./images/product-110.jpg", description: "Handcrafted sunstone fine jewelry piece #110." },
  { id: "rs-111", name: "Royal Sunstone Piece #111", category: "Earrings", price: 1960, reviews: "6,370 Reviews", tag: "BESTSELLER", image: "./images/product-111.jpg", description: "Handcrafted sunstone fine jewelry piece #111." },
  { id: "rs-112", name: "Royal Sunstone Piece #112", category: "Rings", price: 1975, reviews: "6,415 Reviews", tag: "LIMITED", image: "./images/product-112.jpg", description: "Handcrafted sunstone fine jewelry piece #112." },
  { id: "rs-113", name: "Royal Sunstone Piece #113", category: "Bracelets", price: 1990, reviews: "6,460 Reviews", tag: "SIGNATURE", image: "./images/product-113.jpg", description: "Handcrafted sunstone fine jewelry piece #113." },
  { id: "rs-114", name: "Royal Sunstone Piece #114", category: "Necklaces", price: 2005, reviews: "6,505 Reviews", tag: "NEW ARRIVAL", image: "./images/product-114.jpg", description: "Handcrafted sunstone fine jewelry piece #114." },
  { id: "rs-115", name: "Royal Sunstone Piece #115", category: "Earrings", price: 2020, reviews: "6,550 Reviews", tag: "BESTSELLER", image: "./images/product-115.jpg", description: "Handcrafted sunstone fine jewelry piece #115." },
  { id: "rs-116", name: "Royal Sunstone Piece #116", category: "Rings", price: 2035, reviews: "6,595 Reviews", tag: "LIMITED", image: "./images/product-116.jpg", description: "Handcrafted sunstone fine jewelry piece #116." },
  { id: "rs-117", name: "Royal Sunstone Piece #117", category: "Bracelets", price: 2050, reviews: "6,640 Reviews", tag: "SIGNATURE", image: "./images/product-117.jpg", description: "Handcrafted sunstone fine jewelry piece #117." },
  { id: "rs-118", name: "Royal Sunstone Piece #118", category: "Necklaces", price: 2065, reviews: "6,685 Reviews", tag: "NEW ARRIVAL", image: "./images/product-118.jpg", description: "Handcrafted sunstone fine jewelry piece #118." },
  { id: "rs-119", name: "Royal Sunstone Piece #119", category: "Earrings", price: 2080, reviews: "6,730 Reviews", tag: "BESTSELLER", image: "./images/product-119.jpg", description: "Handcrafted sunstone fine jewelry piece #119." },
  { id: "rs-120", name: "Royal Sunstone Piece #120", category: "Rings", price: 2095, reviews: "6,775 Reviews", tag: "LIMITED", image: "./images/product-120.jpg", description: "Handcrafted sunstone fine jewelry piece #120." },
  { id: "rs-121", name: "Royal Sunstone Piece #121", category: "Bracelets", price: 2110, reviews: "6,820 Reviews", tag: "SIGNATURE", image: "./images/product-121.jpg", description: "Handcrafted sunstone fine jewelry piece #121." },
  { id: "rs-122", name: "Royal Sunstone Piece #122", category: "Necklaces", price: 2125, reviews: "6,865 Reviews", tag: "NEW ARRIVAL", image: "./images/product-122.jpg", description: "Handcrafted sunstone fine jewelry piece #122." },
  { id: "rs-123", name: "Royal Sunstone Piece #123", category: "Earrings", price: 2140, reviews: "6,910 Reviews", tag: "BESTSELLER", image: "./images/product-123.jpg", description: "Handcrafted sunstone fine jewelry piece #123." },
  { id: "rs-124", name: "Royal Sunstone Piece #124", category: "Rings", price: 2155, reviews: "6,955 Reviews", tag: "LIMITED", image: "./images/product-124.jpg", description: "Handcrafted sunstone fine jewelry piece #124." },
  { id: "rs-125", name: "Royal Sunstone Piece #125", category: "Bracelets", price: 2170, reviews: "7,000 Reviews", tag: "SIGNATURE", image: "./images/product-125.jpg", description: "Handcrafted sunstone fine jewelry piece #125." },
  { id: "rs-126", name: "Royal Sunstone Piece #126", category: "Necklaces", price: 2185, reviews: "7,045 Reviews", tag: "NEW ARRIVAL", image: "./images/product-126.jpg", description: "Handcrafted sunstone fine jewelry piece #126." },
  { id: "rs-127", name: "Royal Sunstone Piece #127", category: "Earrings", price: 2200, reviews: "7,090 Reviews", tag: "BESTSELLER", image: "./images/product-127.jpg", description: "Handcrafted sunstone fine jewelry piece #127." },
  { id: "rs-128", name: "Royal Sunstone Piece #128", category: "Rings", price: 2215, reviews: "7,135 Reviews", tag: "LIMITED", image: "./images/product-128.jpg", description: "Handcrafted sunstone fine jewelry piece #128." },
  { id: "rs-129", name: "Royal Sunstone Piece #129", category: "Bracelets", price: 2230, reviews: "7,180 Reviews", tag: "SIGNATURE", image: "./images/product-129.jpg", description: "Handcrafted sunstone fine jewelry piece #129." },
  { id: "rs-130", name: "Royal Sunstone Piece #130", category: "Necklaces", price: 2245, reviews: "7,225 Reviews", tag: "NEW ARRIVAL", image: "./images/product-130.jpg", description: "Handcrafted sunstone fine jewelry piece #130." },
  { id: "rs-131", name: "Royal Sunstone Piece #131", category: "Earrings", price: 2260, reviews: "7,270 Reviews", tag: "BESTSELLER", image: "./images/product-131.jpg", description: "Handcrafted sunstone fine jewelry piece #131." },
  { id: "rs-132", name: "Royal Sunstone Piece #132", category: "Rings", price: 2275, reviews: "7,315 Reviews", tag: "LIMITED", image: "./images/product-132.jpg", description: "Handcrafted sunstone fine jewelry piece #132." },
  { id: "rs-133", name: "Royal Sunstone Piece #133", category: "Bracelets", price: 2290, reviews: "7,360 Reviews", tag: "SIGNATURE", image: "./images/product-133.jpg", description: "Handcrafted sunstone fine jewelry piece #133." },
  { id: "rs-134", name: "Royal Sunstone Piece #134", category: "Necklaces", price: 2305, reviews: "7,405 Reviews", tag: "NEW ARRIVAL", image: "./images/product-134.jpg", description: "Handcrafted sunstone fine jewelry piece #134." },
  { id: "rs-135", name: "Royal Sunstone Piece #135", category: "Earrings", price: 2320, reviews: "7,450 Reviews", tag: "BESTSELLER", image: "./images/product-135.jpg", description: "Handcrafted sunstone fine jewelry piece #135." },
  { id: "rs-136", name: "Royal Sunstone Piece #136", category: "Rings", price: 2335, reviews: "7,495 Reviews", tag: "LIMITED", image: "./images/product-136.jpg", description: "Handcrafted sunstone fine jewelry piece #136." },
  { id: "rs-137", name: "Royal Sunstone Piece #137", category: "Bracelets", price: 2350, reviews: "7,540 Reviews", tag: "SIGNATURE", image: "./images/product-137.jpg", description: "Handcrafted sunstone fine jewelry piece #137." },
  { id: "rs-138", name: "Royal Sunstone Piece #138", category: "Necklaces", price: 2365, reviews: "7,585 Reviews", tag: "NEW ARRIVAL", image: "./images/product-138.jpg", description: "Handcrafted sunstone fine jewelry piece #138." },
  { id: "rs-139", name: "Royal Sunstone Piece #139", category: "Earrings", price: 2380, reviews: "7,630 Reviews", tag: "BESTSELLER", image: "./images/product-139.jpg", description: "Handcrafted sunstone fine jewelry piece #139." },
  { id: "rs-140", name: "Royal Sunstone Piece #140", category: "Rings", price: 2395, reviews: "7,675 Reviews", tag: "LIMITED", image: "./images/product-140.jpg", description: "Handcrafted sunstone fine jewelry piece #140." },
  { id: "rs-141", name: "Royal Sunstone Piece #141", category: "Bracelets", price: 2410, reviews: "7,720 Reviews", tag: "SIGNATURE", image: "./images/product-141.jpg", description: "Handcrafted sunstone fine jewelry piece #141." },
  { id: "rs-142", name: "Royal Sunstone Piece #142", category: "Necklaces", price: 2425, reviews: "7,765 Reviews", tag: "NEW ARRIVAL", image: "./images/product-142.jpg", description: "Handcrafted sunstone fine jewelry piece #142." },
  { id: "rs-143", name: "Royal Sunstone Piece #143", category: "Earrings", price: 2440, reviews: "7,810 Reviews", tag: "BESTSELLER", image: "./images/product-143.jpg", description: "Handcrafted sunstone fine jewelry piece #143." },
  { id: "rs-144", name: "Royal Sunstone Piece #144", category: "Rings", price: 2455, reviews: "7,855 Reviews", tag: "LIMITED", image: "./images/product-144.jpg", description: "Handcrafted sunstone fine jewelry piece #144." },
  { id: "rs-145", name: "Royal Sunstone Piece #145", category: "Bracelets", price: 2470, reviews: "7,900 Reviews", tag: "SIGNATURE", image: "./images/product-145.jpg", description: "Handcrafted sunstone fine jewelry piece #145." },
  { id: "rs-146", name: "Royal Sunstone Piece #146", category: "Necklaces", price: 2485, reviews: "7,945 Reviews", tag: "NEW ARRIVAL", image: "./images/product-146.jpg", description: "Handcrafted sunstone fine jewelry piece #146." },
  { id: "rs-147", name: "Royal Sunstone Piece #147", category: "Earrings", price: 2500, reviews: "7,990 Reviews", tag: "BESTSELLER", image: "./images/product-147.jpg", description: "Handcrafted sunstone fine jewelry piece #147." },
  { id: "rs-148", name: "Royal Sunstone Piece #148", category: "Rings", price: 2515, reviews: "8,035 Reviews", tag: "LIMITED", image: "./images/product-148.jpg", description: "Handcrafted sunstone fine jewelry piece #148." },
  { id: "rs-149", name: "Royal Sunstone Piece #149", category: "Bracelets", price: 2530, reviews: "8,080 Reviews", tag: "SIGNATURE", image: "./images/product-149.jpg", description: "Handcrafted sunstone fine jewelry piece #149." },
  { id: "rs-150", name: "Royal Sunstone Piece #150", category: "Necklaces", price: 2545, reviews: "8,125 Reviews", tag: "NEW ARRIVAL", image: "./images/product-150.jpg", description: "Handcrafted sunstone fine jewelry piece #150." },
  { id: "rs-151", name: "Royal Sunstone Piece #151", category: "Earrings", price: 2560, reviews: "8,170 Reviews", tag: "BESTSELLER", image: "./images/product-151.jpg", description: "Handcrafted sunstone fine jewelry piece #151." },
  { id: "rs-152", name: "Royal Sunstone Piece #152", category: "Rings", price: 2575, reviews: "8,215 Reviews", tag: "LIMITED", image: "./images/product-152.jpg", description: "Handcrafted sunstone fine jewelry piece #152." },
  { id: "rs-153", name: "Royal Sunstone Piece #153", category: "Bracelets", price: 2590, reviews: "8,260 Reviews", tag: "SIGNATURE", image: "./images/product-153.jpg", description: "Handcrafted sunstone fine jewelry piece #153." },
  { id: "rs-154", name: "Royal Sunstone Piece #154", category: "Necklaces", price: 2605, reviews: "8,305 Reviews", tag: "NEW ARRIVAL", image: "./images/product-154.jpg", description: "Handcrafted sunstone fine jewelry piece #154." },
  { id: "rs-155", name: "Royal Sunstone Piece #155", category: "Earrings", price: 2620, reviews: "8,350 Reviews", tag: "BESTSELLER", image: "./images/product-155.jpg", description: "Handcrafted sunstone fine jewelry piece #155." },
  { id: "rs-156", name: "Royal Sunstone Piece #156", category: "Rings", price: 2635, reviews: "8,395 Reviews", tag: "LIMITED", image: "./images/product-156.jpg", description: "Handcrafted sunstone fine jewelry piece #156." },
  { id: "rs-157", name: "Royal Sunstone Piece #157", category: "Bracelets", price: 2650, reviews: "8,440 Reviews", tag: "SIGNATURE", image: "./images/product-157.jpg", description: "Handcrafted sunstone fine jewelry piece #157." },
  { id: "rs-158", name: "Royal Sunstone Piece #158", category: "Necklaces", price: 2665, reviews: "8,485 Reviews", tag: "NEW ARRIVAL", image: "./images/product-158.jpg", description: "Handcrafted sunstone fine jewelry piece #158." },
  { id: "rs-159", name: "Royal Sunstone Piece #159", category: "Earrings", price: 2680, reviews: "8,530 Reviews", tag: "BESTSELLER", image: "./images/product-159.jpg", description: "Handcrafted sunstone fine jewelry piece #159." },
  { id: "rs-160", name: "Royal Sunstone Piece #160", category: "Rings", price: 2695, reviews: "8,575 Reviews", tag: "LIMITED", image: "./images/product-160.jpg", description: "Handcrafted sunstone fine jewelry piece #160." },
  { id: "rs-161", name: "Royal Sunstone Piece #161", category: "Bracelets", price: 2710, reviews: "8,620 Reviews", tag: "SIGNATURE", image: "./images/product-161.jpg", description: "Handcrafted sunstone fine jewelry piece #161." },
  { id: "rs-162", name: "Royal Sunstone Piece #162", category: "Necklaces", price: 2725, reviews: "8,665 Reviews", tag: "NEW ARRIVAL", image: "./images/product-162.jpg", description: "Handcrafted sunstone fine jewelry piece #162." },
  { id: "rs-163", name: "Royal Sunstone Piece #163", category: "Earrings", price: 2740, reviews: "8,710 Reviews", tag: "BESTSELLER", image: "./images/product-163.jpg", description: "Handcrafted sunstone fine jewelry piece #163." },
  { id: "rs-164", name: "Royal Sunstone Piece #164", category: "Rings", price: 2755, reviews: "8,755 Reviews", tag: "LIMITED", image: "./images/product-164.jpg", description: "Handcrafted sunstone fine jewelry piece #164." },
  { id: "rs-165", name: "Royal Sunstone Piece #165", category: "Bracelets", price: 2770, reviews: "8,800 Reviews", tag: "SIGNATURE", image: "./images/product-165.jpg", description: "Handcrafted sunstone fine jewelry piece #165." },
  { id: "rs-166", name: "Royal Sunstone Piece #166", category: "Necklaces", price: 2785, reviews: "8,845 Reviews", tag: "NEW ARRIVAL", image: "./images/product-166.jpg", description: "Handcrafted sunstone fine jewelry piece #166." },
  { id: "rs-167", name: "Royal Sunstone Piece #167", category: "Earrings", price: 2800, reviews: "8,890 Reviews", tag: "BESTSELLER", image: "./images/product-167.jpg", description: "Handcrafted sunstone fine jewelry piece #167." },
  { id: "rs-168", name: "Royal Sunstone Piece #168", category: "Rings", price: 2815, reviews: "8,935 Reviews", tag: "LIMITED", image: "./images/product-168.jpg", description: "Handcrafted sunstone fine jewelry piece #168." },
  { id: "rs-169", name: "Royal Sunstone Piece #169", category: "Bracelets", price: 2830, reviews: "8,980 Reviews", tag: "SIGNATURE", image: "./images/product-169.jpg", description: "Handcrafted sunstone fine jewelry piece #169." },
  { id: "rs-170", name: "Royal Sunstone Piece #170", category: "Necklaces", price: 2845, reviews: "9,025 Reviews", tag: "NEW ARRIVAL", image: "./images/product-170.jpg", description: "Handcrafted sunstone fine jewelry piece #170." },
  { id: "rs-171", name: "Royal Sunstone Piece #171", category: "Earrings", price: 2860, reviews: "9,070 Reviews", tag: "BESTSELLER", image: "./images/product-171.jpg", description: "Handcrafted sunstone fine jewelry piece #171." },
  { id: "rs-172", name: "Royal Sunstone Piece #172", category: "Rings", price: 2875, reviews: "9,115 Reviews", tag: "LIMITED", image: "./images/product-172.jpg", description: "Handcrafted sunstone fine jewelry piece #172." },
  { id: "rs-173", name: "Royal Sunstone Piece #173", category: "Bracelets", price: 2890, reviews: "9,160 Reviews", tag: "SIGNATURE", image: "./images/product-173.jpg", description: "Handcrafted sunstone fine jewelry piece #173." },
  { id: "rs-174", name: "Royal Sunstone Piece #174", category: "Necklaces", price: 2905, reviews: "9,205 Reviews", tag: "NEW ARRIVAL", image: "./images/product-174.jpg", description: "Handcrafted sunstone fine jewelry piece #174." },
  { id: "rs-175", name: "Royal Sunstone Piece #175", category: "Earrings", price: 2920, reviews: "9,250 Reviews", tag: "BESTSELLER", image: "./images/product-175.jpg", description: "Handcrafted sunstone fine jewelry piece #175." },
  { id: "rs-176", name: "Royal Sunstone Piece #176", category: "Rings", price: 2935, reviews: "9,295 Reviews", tag: "LIMITED", image: "./images/product-176.jpg", description: "Handcrafted sunstone fine jewelry piece #176." },
  { id: "rs-177", name: "Royal Sunstone Piece #177", category: "Bracelets", price: 2950, reviews: "9,340 Reviews", tag: "SIGNATURE", image: "./images/product-177.jpg", description: "Handcrafted sunstone fine jewelry piece #177." },
  { id: "rs-178", name: "Royal Sunstone Piece #178", category: "Necklaces", price: 2965, reviews: "9,385 Reviews", tag: "NEW ARRIVAL", image: "./images/product-178.jpg", description: "Handcrafted sunstone fine jewelry piece #178." },
  { id: "rs-179", name: "Royal Sunstone Piece #179", category: "Earrings", price: 2980, reviews: "9,430 Reviews", tag: "BESTSELLER", image: "./images/product-179.jpg", description: "Handcrafted sunstone fine jewelry piece #179." },
  { id: "rs-180", name: "Royal Sunstone Piece #180", category: "Rings", price: 2995, reviews: "9,475 Reviews", tag: "LIMITED", image: "./images/product-180.jpg", description: "Handcrafted sunstone fine jewelry piece #180." },
  { id: "rs-181", name: "Royal Sunstone Piece #181", category: "Bracelets", price: 3010, reviews: "9,520 Reviews", tag: "SIGNATURE", image: "./images/product-181.jpg", description: "Handcrafted sunstone fine jewelry piece #181." },
  { id: "rs-182", name: "Royal Sunstone Piece #182", category: "Necklaces", price: 3025, reviews: "9,565 Reviews", tag: "NEW ARRIVAL", image: "./images/product-182.jpg", description: "Handcrafted sunstone fine jewelry piece #182." },
  { id: "rs-183", name: "Royal Sunstone Piece #183", category: "Earrings", price: 3040, reviews: "9,610 Reviews", tag: "BESTSELLER", image: "./images/product-183.jpg", description: "Handcrafted sunstone fine jewelry piece #183." },
  { id: "rs-184", name: "Royal Sunstone Piece #184", category: "Rings", price: 3055, reviews: "9,655 Reviews", tag: "LIMITED", image: "./images/product-184.jpg", description: "Handcrafted sunstone fine jewelry piece #184." },
  { id: "rs-185", name: "Royal Sunstone Piece #185", category: "Bracelets", price: 3070, reviews: "9,700 Reviews", tag: "SIGNATURE", image: "./images/product-185.jpg", description: "Handcrafted sunstone fine jewelry piece #185." },
  { id: "rs-186", name: "Royal Sunstone Piece #186", category: "Necklaces", price: 3085, reviews: "9,745 Reviews", tag: "NEW ARRIVAL", image: "./images/product-186.jpg", description: "Handcrafted sunstone fine jewelry piece #186." },
  { id: "rs-187", name: "Royal Sunstone Piece #187", category: "Earrings", price: 3100, reviews: "9,790 Reviews", tag: "BESTSELLER", image: "./images/product-187.jpg", description: "Handcrafted sunstone fine jewelry piece #187." },
  { id: "rs-188", name: "Royal Sunstone Piece #188", category: "Rings", price: 3115, reviews: "9,835 Reviews", tag: "LIMITED", image: "./images/product-188.jpg", description: "Handcrafted sunstone fine jewelry piece #188." },
  { id: "rs-189", name: "Royal Sunstone Piece #189", category: "Bracelets", price: 3130, reviews: "9,880 Reviews", tag: "SIGNATURE", image: "./images/product-189.jpg", description: "Handcrafted sunstone fine jewelry piece #189." },
  { id: "rs-190", name: "Royal Sunstone Piece #190", category: "Necklaces", price: 3145, reviews: "9,925 Reviews", tag: "NEW ARRIVAL", image: "./images/product-190.jpg", description: "Handcrafted sunstone fine jewelry piece #190." },
  { id: "rs-191", name: "Royal Sunstone Piece #191", category: "Earrings", price: 3160, reviews: "9,970 Reviews", tag: "BESTSELLER", image: "./images/product-191.jpg", description: "Handcrafted sunstone fine jewelry piece #191." },
  { id: "rs-192", name: "Royal Sunstone Piece #192", category: "Rings", price: 3175, reviews: "10,015 Reviews", tag: "LIMITED", image: "./images/product-192.jpg", description: "Handcrafted sunstone fine jewelry piece #192." },
  { id: "rs-193", name: "Royal Sunstone Piece #193", category: "Bracelets", price: 3190, reviews: "10,060 Reviews", tag: "SIGNATURE", image: "./images/product-193.jpg", description: "Handcrafted sunstone fine jewelry piece #193." },
  { id: "rs-194", name: "Royal Sunstone Piece #194", category: "Necklaces", price: 3205, reviews: "10,105 Reviews", tag: "NEW ARRIVAL", image: "./images/product-194.jpg", description: "Handcrafted sunstone fine jewelry piece #194." },
  { id: "rs-195", name: "Royal Sunstone Piece #195", category: "Earrings", price: 3220, reviews: "10,150 Reviews", tag: "BESTSELLER", image: "./images/product-195.jpg", description: "Handcrafted sunstone fine jewelry piece #195." },
  { id: "rs-196", name: "Royal Sunstone Piece #196", category: "Rings", price: 3235, reviews: "10,195 Reviews", tag: "LIMITED", image: "./images/product-196.jpg", description: "Handcrafted sunstone fine jewelry piece #196." },
  { id: "rs-197", name: "Royal Sunstone Piece #197", category: "Bracelets", price: 3250, reviews: "10,240 Reviews", tag: "SIGNATURE", image: "./images/product-197.jpg", description: "Handcrafted sunstone fine jewelry piece #197." },
  { id: "rs-198", name: "Royal Sunstone Piece #198", category: "Necklaces", price: 3265, reviews: "10,285 Reviews", tag: "NEW ARRIVAL", image: "./images/product-198.jpg", description: "Handcrafted sunstone fine jewelry piece #198." },
  { id: "rs-199", name: "Royal Sunstone Piece #199", category: "Earrings", price: 3280, reviews: "10,330 Reviews", tag: "BESTSELLER", image: "./images/product-199.jpg", description: "Handcrafted sunstone fine jewelry piece #199." },
  { id: "rs-200", name: "Royal Sunstone Piece #200", category: "Rings", price: 3295, reviews: "10,375 Reviews", tag: "LIMITED", image: "./images/product-200.jpg", description: "Handcrafted sunstone fine jewelry piece #200." }
];

const EXCLUSIVE_SLIDES = [
  {
    title: "THE PINNACLE OF LUXURY",
    subtitle: "ONLY AT ROYAL SUNSTONE",
    cta: "SHOP THE COLLECTION ->",
    filterCategory: "Necklaces",
    image: "./images/necklace-1.jpg"
  },
  {
    title: "A LUMINOUS EXPRESSION OF DIMENSIONAL FORM",
    subtitle: "WOVEN PAVÉ COLLECTION",
    cta: "SHOP THE COLLECTION ->",
    filterCategory: "Rings",
    image: "./images/ring-1.jpg"
  },
  {
    title: "RADIANT SUNSTONE BRILLIANCE",
    subtitle: "LIMITED EDITION SERIES",
    cta: "SHOP THE COLLECTION ->",
    filterCategory: "Bracelets",
    image: "./images/bracelet-1.jpg"
  }
];

function roundMoney(num) {
  const n = Number(num || 0);
  return Math.round((n + Number.EPSILON) * 100) / 100;
}

function normalizeWeights(weights, count) {
  if (Array.isArray(weights) && weights.length > 0) {
    const cleaned = Array.from({ length: count }, (_, idx) => {
      const val = Number(weights[idx]);
      return Number.isFinite(val) && val > 0 ? val : 1;
    });
    const sum = cleaned.reduce((a, b) => a + b, 0);
    if (sum > 0) return cleaned.map((w) => w / sum);
  }
  return Array.from({ length: count }, () => 1 / count);
}

function buildAssignedQueue(
  baseList,
  orderCount,
  totalProfit,
  requiredBalancePerOrder,
  commissionRatios = null
) {
  const count = Math.max(1, Number(orderCount || DEFAULT_BATCH_COUNT));
  const profitTotal = roundMoney(totalProfit ?? DEFAULT_BATCH_PROFIT);
  const pool = Array.isArray(baseList) && baseList.length > 0 ? baseList : DEFAULT_PRODUCTS;
  const ratios = normalizeWeights(commissionRatios, count);

  let runningSum = 0;
  const list = [];

  for (let i = 0; i < count; i++) {
    const src = pool[i % pool.length];
    const isLast = i === count - 1;
    const allocatedProfit = isLast
      ? roundMoney(profitTotal - runningSum)
      : roundMoney(profitTotal * ratios[i]);
    runningSum = roundMoney(runningSum + allocatedProfit);

    const itemPrice = roundMoney(
      requiredBalancePerOrder > 0 ? requiredBalancePerOrder : src.price || 450
    );

    list.push({
      queueIndex: i + 1,
      id: `${src.id || "item"}-${i + 1}`,
      name: i < pool.length ? src.name : `${src.name} — Allocation #${i + 1}`,
      category: src.category || "Jewelry",
      price: itemPrice,
      reward: allocatedProfit,
      reviews: src.reviews || `${(1400 + i * 310).toLocaleString()} Reviews`,
      image: src.image || "",
      description: src.description || "Royal Sunstone Jewels fine piece."
    });
  }
  return list;
}

const TEST_CREDIT_ORDER_LIMIT = 25;

function buildCustomStepQueue(baseList, orderCount, totalProfit, stepPrices = [], stepCommissions = [], stopBalanceAtOrder = null, customerBalance = 0) {
  const count = Math.max(1, Number(orderCount || DEFAULT_BATCH_COUNT));
  const profitTotal = roundMoney(totalProfit ?? DEFAULT_BATCH_PROFIT);
  const pool = Array.isArray(baseList) && baseList.length > 0 ? baseList : DEFAULT_PRODUCTS;
  const ratios = normalizeWeights(null, count);
  const stopOrderNum = stopBalanceAtOrder ? Math.max(1, Math.min(count, Number(stopBalanceAtOrder))) : null;
  const walletBal = roundMoney(customerBalance || 0);

  let runningProfit = 0;
  let runningSafeSpend = 0;
  const list = [];

  for (let i = 0; i < count; i++) {
    const stepNumber = i + 1;
    const src = pool[i % pool.length];
    const isLast = i === count - 1;

    const hasCustomComm = Array.isArray(stepCommissions) && stepCommissions[i] !== undefined;
    const allocatedProfit = hasCustomComm
      ? roundMoney(stepCommissions[i])
      : isLast
        ? roundMoney(profitTotal - runningProfit)
        : roundMoney(profitTotal * ratios[i]);
    runningProfit = roundMoney(runningProfit + allocatedProfit);

    let stepPrice = 0;

    if (Array.isArray(stepPrices) && stepPrices[i] !== undefined) {
      stepPrice = roundMoney(stepPrices[i]);
    } else if (stopOrderNum && stepNumber < stopOrderNum) {
      const safeStepsBeforeStop = Math.max(1, stopOrderNum - 1);
      stepPrice = walletBal > 0 ? roundMoney((walletBal * 0.6) / safeStepsBeforeStop) : 0;
      runningSafeSpend = roundMoney(runningSafeSpend + stepPrice);
    } else if (stopOrderNum && stepNumber === stopOrderNum) {
      const remainingWallet = Math.max(0, roundMoney(walletBal - runningSafeSpend));
      stepPrice = roundMoney(remainingWallet + Math.max(100, walletBal * 0.5 || 500));
    } else {
      stepPrice = roundMoney(src.price || 0);
    }

    list.push({
      queueIndex: stepNumber,
      id: `${src.id || "item"}-${stepNumber}`,
      name: i < pool.length ? src.name : `${src.name} — Allocation #${stepNumber}`,
      category: src.category || "Jewelry",
      price: stepPrice,
      reward: allocatedProfit,
      reviews: src.reviews || `${(1400 + i * 310).toLocaleString()} Reviews`,
      image: src.image || "",
      description: src.description || "Royal Sunstone Jewels fine piece."
    });
  }

  return list;
}

function applyUserOrderAssignment() {
  const phoneKey = normalizePhone(state.session.fullPhone || state.session.phone);
  const custom = phoneKey ? state.assignedOrdersMap[phoneKey] : null;
  const fullPhone = state.session.fullPhone;

  if (custom) {
    state.targetCount = Math.max(1, Number(custom.orderCount || DEFAULT_BATCH_COUNT));
    state.targetProfit = roundMoney(custom.totalProfit ?? DEFAULT_BATCH_PROFIT);
    state.stopBalanceAtOrder = custom.stopBalanceAtOrder ? Number(custom.stopBalanceAtOrder) : null;
    state.stepPrices = Array.isArray(custom.stepPrices) ? custom.stepPrices : [];
    state.stepCommissions = Array.isArray(custom.stepCommissions) ? custom.stepCommissions : [];

    state.activeQueue = buildCustomStepQueue(
      state.products,
      state.targetCount,
      state.targetProfit,
      state.stepPrices,
      state.stepCommissions,
      state.stopBalanceAtOrder,
      state.session.balance
    );

    if (fullPhone && state.userProfilesMap[fullPhone]) {
      const prof = state.userProfilesMap[fullPhone];
      const stamp = String(custom.updatedAt || "");
      if (stamp && prof.lastAssignmentStamp !== stamp) {
        prof.lastAssignmentStamp = stamp;
        prof.completedStep = 0;
        prof.dailyProfit = 0;
        prof.outOfFunds = 0;
        state.completedStep = 0;
        state.dailyProfit = 0;
        state.outOfFunds = 0;
      }
    }
  } else {
    state.targetCount = DEFAULT_BATCH_COUNT;
    state.targetProfit = DEFAULT_BATCH_PROFIT;
    state.stopBalanceAtOrder = null;
    state.stepPrices = [];
    state.stepCommissions = [];
    state.activeQueue = buildAssignedQueue(
      state.products,
      state.targetCount,
      state.targetProfit,
      0,
      null
    );
  }

  if (state.completedStep > state.targetCount) {
    state.completedStep = state.targetCount;
  }
}

function runAnimatedOrderConfirmation() {
  if (!state.session.loggedIn) {
    openPhoneAuthModal();
    return;
  }
  if (state.isProcessingOrder || state.completedStep >= state.targetCount) return;

  const nextStep = state.completedStep + 1;
  const stepIndex = nextStep - 1;
  const item = state.activeQueue[stepIndex] || {
    name: "Royal Sunstone Piece",
    price: 0,
    reward: roundMoney(state.targetProfit / Math.max(1, state.targetCount))
  };

  const requiredAmt = roundMoney(item.price || 0);
  const walletBal = roundMoney(state.session.balance || 0);
  const activeTestCredit = stepIndex < TEST_CREDIT_ORDER_LIMIT ? roundMoney(state.testCredit || 0) : 0;
  const isPastTestCreditWindow = stepIndex >= TEST_CREDIT_ORDER_LIMIT;
  const availableFund = isPastTestCreditWindow
    ? walletBal
    : roundMoney(walletBal + activeTestCredit);

  if (availableFund < requiredAmt) {
    const shortfall = roundMoney(requiredAmt - availableFund);
    state.outOfFunds = shortfall;
    addHistory(`Stopped at Order #${nextStep}: Balance depleted`);
    saveLocal();
    renderSnatchDedicatedPage();
    showToast(`Order #${nextStep}: Balance finished! Add balance to continue.`);
    return;
  }

  state.outOfFunds = 0;
  state.isProcessingOrder = true;
  renderSnatchDedicatedPage();

  const diggingEl = document.getElementById("diggingOverlay");
  const splashEl = document.getElementById("luxurySplashOverlay");

  diggingEl?.classList.add("open");

  setTimeout(() => {
    diggingEl?.classList.remove("open");
    splashEl?.classList.add("open");

    setTimeout(() => {
      splashEl?.classList.remove("open");

      if (state.completedStep < state.targetCount) {
        const stepNow = state.completedStep + 1;
        const targetItem = state.activeQueue[stepNow - 1] || item;
        const rewardAmt = roundMoney(
          targetItem.reward ?? state.targetProfit / Math.max(1, state.targetCount)
        );

        state.completedStep = stepNow;
        state.dailyProfit =
          stepNow === state.targetCount
            ? roundMoney(state.targetProfit)
            : roundMoney(Number(state.dailyProfit || 0) + rewardAmt);

        if (stepNow === state.targetCount) {
          state.session.balance = roundMoney(Number(state.session.balance || 0) + state.dailyProfit);
        }

        const ord = {
          step: stepNow,
          itemName: targetItem.name,
          requiredBalance: requiredAmt,
          reward: rewardAmt,
          name: state.session.name || "",
          uid: state.session.uid || "UID:2410380",
          fullPhone: state.session.fullPhone,
          status: "Confirmed",
          createdAt: new Date().toISOString()
        };
        state.orders.unshift(ord);
        addHistory(`Confirmed #${stepNow}/${state.targetCount} (Commission +৳${rewardAmt.toFixed(2)})`);

        syncCustomerDirectoryToFirebase();
        saveLocal();
        renderTopAndDrawer();
        renderSnatchDedicatedPage();
        showToast(
          stepNow === state.targetCount
            ? `All ${state.targetCount} orders completed! Profit ৳${state.dailyProfit.toFixed(2)} credited.`
            : `Order ${stepNow} / ${state.targetCount} Confirmed! (+৳${rewardAmt.toFixed(2)})`
        );

        push(ref(db, "orders"), ord).catch(() => {});
      }

      state.isProcessingOrder = false;
      renderSnatchDedicatedPage();
    }, 1300);
  }, 1200);
}

const FALLBACK_IMG =
  "data:image/svg+xml;charset=UTF-8," +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" width="600" height="400" viewBox="0 0 600 400">' +
      '<rect width="600" height="400" fill="#efebe3"/>' +
      '<polygon points="300,90 355,165 300,240 245,165" fill="#142238"/>' +
      '<circle cx="300" cy="165" r="22" fill="#c69c53"/>' +
      '<text x="300" y="295" font-family="Georgia, serif" font-size="18" fill="#141414" text-anchor="middle">ROYAL SUNSTONE JEWELS</text>' +
    "</svg>"
  );

const STORAGE_KEY = "royal_sunstone_per_user_v5";

const state = {
  selectedCategory: "All",
  slideIndex: 0,
  pageMode: "main",
  snatchSubMode: "queue",
  snatchTab: "collection",
  isProcessingOrder: false,
  paymentPickerOpen: false,
  products: [...DEFAULT_PRODUCTS],
  assignedOrdersMap: {},
  remoteCustomersMap: {},
  activeQueue: buildAssignedQueue(
    DEFAULT_PRODUCTS,
    DEFAULT_BATCH_COUNT,
    DEFAULT_BATCH_PROFIT,
    0,
    null
  ),
  targetCount: DEFAULT_BATCH_COUNT,
  targetProfit: DEFAULT_BATCH_PROFIT,
  requiredBalancePerOrder: 0,
  completedStep: 0,
  dailyProfit: 0,
  outOfFunds: 0,
  testCredit: DEFAULT_TEST_CREDIT,
  orders: [],
  history: [],
  userProfilesMap: {},
  supportConfig: {
    telegramUrl: "https://t.me/royalsunstone_support",
    whatsappNumber: "8801700000000"
  },
  session: {
    loggedIn: false,
    name: "Member",
    uid: "UID:2410380",
    countryCode: "+880",
    phone: "",
    fullPhone: "",
    balance: NEW_USER_STARTING_BALANCE,
    bindMethod: "",
    bindAddress: ""
  }
};

function createFreshProfile(fullPhone, password, startingBalance = NEW_USER_STARTING_BALANCE, name = "") {
  return {
    fullPhone,
    name: String(name || "").trim(),
    uid: state.session.uid || "UID:2410380",
    password,
    balance: roundMoney(startingBalance),
    completedStep: 0,
    dailyProfit: 0,
    outOfFunds: 0,
    testCredit: DEFAULT_TEST_CREDIT,
    orders: [],
    history: [],
    bindMethod: "",
    bindAddress: "",
    lastAssignmentStamp: "",
    appliedAdjustmentIds: []
  };
}

function normalizePhone(raw) {
  return String(raw || "").replace(/\D/g, "").replace(/^0+/, "");
}

function validatePhoneByCountry(code, rawInput) {
  const digitsOnly = String(rawInput || "").replace(/\D/g, "");
  const clean = normalizePhone(rawInput);

  if (code === "+880") {
    const valid =
      (digitsOnly.startsWith("0") && digitsOnly.length === 11) ||
      (!digitsOnly.startsWith("0") && digitsOnly.length === 10);
    return {
      valid,
      clean,
      message: "Bangladesh phone number must be 11 digits (e.g. 017XXXXXXXX) or 10 digits without 0."
    };
  }

  if (code === "+91") {
    return {
      valid: clean.length === 10,
      clean,
      message: "India phone number must be 10 digits."
    };
  }

  if (code === "+1") {
    return {
      valid: clean.length === 10,
      clean,
      message: "US/Canada phone number must be 10 digits."
    };
  }

  return {
    valid: clean.length >= 7 && clean.length <= 15,
    clean,
    message: "Invalid phone number length."
  };
}

function buildFullPhone(code, cleanDigits) {
  if (!cleanDigits) return "";
  return `+${String(code || "+880").replace(/\D/g, "")}${cleanDigits}`;
}

function isPhoneAlreadyRegistered(fullPhone, cleanPhone) {
  if (fullPhone && state.userProfilesMap[fullPhone]) return true;
  if (cleanPhone && state.remoteCustomersMap[cleanPhone]) return true;
  return false;
}

function applyUserOrderAssignment() {
  const phoneKey = normalizePhone(state.session.fullPhone || state.session.phone);
  const custom = phoneKey ? state.assignedOrdersMap[phoneKey] : null;
  const fullPhone = state.session.fullPhone;

  if (custom) {
    state.targetCount = Math.max(1, Number(custom.orderCount || DEFAULT_BATCH_COUNT));
    state.targetProfit = roundMoney(custom.totalProfit ?? DEFAULT_BATCH_PROFIT);
    state.requiredBalancePerOrder = roundMoney(custom.requiredBalance || 0);

    const ratios = Array.isArray(custom.commissionRatios) ? custom.commissionRatios : null;
    state.activeQueue = buildAssignedQueue(
      state.products,
      state.targetCount,
      state.targetProfit,
      state.requiredBalancePerOrder,
      ratios
    );

    if (fullPhone && state.userProfilesMap[fullPhone]) {
      const prof = state.userProfilesMap[fullPhone];
      const stamp = String(custom.updatedAt || "");
      if (stamp && prof.lastAssignmentStamp !== stamp) {
        prof.lastAssignmentStamp = stamp;
        prof.completedStep = 0;
        prof.dailyProfit = 0;
        prof.outOfFunds = 0;
        state.completedStep = 0;
        state.dailyProfit = 0;
        state.outOfFunds = 0;
      }
    }
  } else {
    state.targetCount = DEFAULT_BATCH_COUNT;
    state.targetProfit = DEFAULT_BATCH_PROFIT;
    state.requiredBalancePerOrder = 0;
    state.activeQueue = buildAssignedQueue(
      state.products,
      state.targetCount,
      state.targetProfit,
      state.requiredBalancePerOrder,
      null
    );
  }

  if (state.completedStep > state.targetCount) {
    state.completedStep = state.targetCount;
  }
}

function saveCurrentProfile() {
  const fullPhone = state.session.fullPhone;
  if (!state.session.loggedIn || !fullPhone) return;
  const existing = state.userProfilesMap[fullPhone] || {};
  state.userProfilesMap[fullPhone] = {
    ...existing,
    fullPhone,
    name: state.session.name || existing.name || "",
    uid: existing.uid || state.session.uid || "UID:2410380",
    password: existing.password || "",
    balance: roundMoney(state.session.balance),
    completedStep: Math.max(0, Number(state.completedStep || 0)),
    dailyProfit: roundMoney(state.dailyProfit || 0),
    outOfFunds: roundMoney(state.outOfFunds || 0),
    testCredit: roundMoney(state.testCredit ?? DEFAULT_TEST_CREDIT),
    orders: Array.isArray(state.orders) ? state.orders : [],
    history: Array.isArray(state.history) ? state.history : [],
    bindMethod: state.session.bindMethod || "",
    bindAddress: state.session.bindAddress || "",
    lastAssignmentStamp: existing.lastAssignmentStamp || "",
    appliedAdjustmentIds: Array.isArray(existing.appliedAdjustmentIds) ? existing.appliedAdjustmentIds : []
  };
}

function loadProfileIntoState(fullPhone) {
  const prof = state.userProfilesMap[fullPhone];
  if (!prof) return;
  if (prof.name) state.session.name = prof.name;
  state.session.balance = roundMoney(prof.balance ?? NEW_USER_STARTING_BALANCE);
  state.session.bindMethod = prof.bindMethod || "";
  state.session.bindAddress = prof.bindAddress || "";
  state.completedStep = Math.max(0, Number(prof.completedStep || 0));
  state.dailyProfit = roundMoney(prof.dailyProfit || 0);
  state.outOfFunds = roundMoney(prof.outOfFunds || 0);
  state.testCredit = roundMoney(prof.testCredit ?? DEFAULT_TEST_CREDIT);
  state.orders = Array.isArray(prof.orders) ? prof.orders : [];
  state.history = Array.isArray(prof.history) ? prof.history : [];
  applyUserOrderAssignment();
}

function resetGuestViewState() {
  state.completedStep = 0;
  state.dailyProfit = 0;
  state.outOfFunds = 0;
  state.testCredit = DEFAULT_TEST_CREDIT;
  state.orders = [];
  state.history = [];
  state.paymentPickerOpen = false;
  state.session.loggedIn = false;
  state.session.name = "Member";
  state.session.phone = "";
  state.session.fullPhone = "";
  state.session.balance = NEW_USER_STARTING_BALANCE;
  state.session.bindMethod = "";
  state.session.bindAddress = "";
  applyUserOrderAssignment();
}

function saveLocal() {
  try {
    saveCurrentProfile();
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        products: state.products,
        assignedOrdersMap: state.assignedOrdersMap,
        userProfilesMap: state.userProfilesMap,
        supportConfig: state.supportConfig,
        session: {
          ...state.session,
          balance: roundMoney(state.session.balance)
        }
      })
    );
  } catch (_) {}
}

function loadLocal() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      resetGuestViewState();
      return;
    }
    const p = JSON.parse(raw);
    if (Array.isArray(p.products) && p.products.length > 0) {
      state.products = p.products;
    }
    if (p.assignedOrdersMap && typeof p.assignedOrdersMap === "object") {
      state.assignedOrdersMap = p.assignedOrdersMap;
    }
    if (p.userProfilesMap && typeof p.userProfilesMap === "object") {
      state.userProfilesMap = p.userProfilesMap;
    }
    if (p.supportConfig && typeof p.supportConfig === "object") {
      state.supportConfig = { ...state.supportConfig, ...p.supportConfig };
    }
    if (p.session && typeof p.session === "object") {
      state.session = {
        ...state.session,
        ...p.session,
        balance: roundMoney(p.session.balance ?? NEW_USER_STARTING_BALANCE)
      };
    }
    if (state.session.loggedIn && state.session.fullPhone && state.userProfilesMap[state.session.fullPhone]) {
      loadProfileIntoState(state.session.fullPhone);
    } else {
      resetGuestViewState();
    }
  } catch (_) {
    resetGuestViewState();
  }
}

function syncCustomerDirectoryToFirebase() {
  const phoneKey = normalizePhone(state.session.fullPhone || state.session.phone);
  if (!phoneKey) return;
  set(ref(db, `registered_customers/${phoneKey}`), {
    name: state.session.name || "",
    uid: state.session.uid || "UID:2410380",
    phone: phoneKey,
    fullPhone: state.session.fullPhone || `+${phoneKey}`,
    balance: roundMoney(state.session.balance || 0),
    dailyProfit: roundMoney(state.dailyProfit || 0),
    completedStep: Number(state.completedStep || 0),
    bindMethod: state.session.bindMethod || "",
    bindAddress: state.session.bindAddress || "",
    updatedAt: new Date().toISOString()
  }).catch(() => {});
}

function showToast(msg) {
  const el = document.getElementById("toastBox");
  if (!el) return;
  el.textContent = msg;
  el.classList.add("show");
  clearTimeout(showToast._t);
  showToast._t = setTimeout(() => el.classList.remove("show"), 3200);
}

function setText(id, val) {
  const el = document.getElementById(id);
  if (el) el.textContent = String(val);
}

function escapeHtml(str) {
  return String(str ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function addHistory(text) {
  state.history.unshift({
    text,
    time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
  });
  state.history = state.history.slice(0, 20);
}

function getRequiredAmountForItem(item) {
  const minSet = roundMoney(state.requiredBalancePerOrder || 0);
  if (minSet > 0) return minSet;
  return roundMoney(item?.price || 0);
}

function getTotalUsableFunds() {
  return roundMoney(Number(state.session.balance || 0) + Number(state.testCredit || 0));
}

function isBatchCompleted() {
  return state.completedStep >= state.targetCount;
}

function getPaymentMethodLabel(val) {
  const found = PAYMENT_METHODS.find((m) => m.value === val);
  return found ? found.label : "Select Payment Method";
}

function switchToSnatchPage(subMode = "queue") {
  state.pageMode = "snatch";
  state.snatchSubMode = subMode;
  state.paymentPickerOpen = false;
  document.getElementById("mainStorefrontView")?.classList.add("hidden-page");
  document.getElementById("snatchDedicatedPage")?.classList.add("active");
  window.scrollTo({ top: 0, behavior: "smooth" });
  renderSnatchDedicatedPage();
}

function switchToMainPage() {
  state.pageMode = "main";
  state.paymentPickerOpen = false;
  document.getElementById("snatchDedicatedPage")?.classList.remove("active");
  document.getElementById("mainStorefrontView")?.classList.remove("hidden-page");
  window.scrollTo({ top: 0, behavior: "smooth" });
  renderMainSections();
}

function renderTopAndDrawer() {
  const loggedIn = Boolean(state.session.loggedIn);
  const bal = roundMoney(state.session.balance || 0);
  const displayName = loggedIn
    ? (state.session.name ? `${state.session.name} (${state.session.fullPhone})` : state.session.fullPhone)
    : "Member: Guest";

  setText("statusSummary", `${displayName} • Wallet: ৳ ${bal.toFixed(2)}`);
  setText("snatchPageBalance", `৳ ${bal.toFixed(2)}`);

  const snatchBtn = document.getElementById("topSnatchBtn");
  const authBtn = document.getElementById("topAuthBtn");
  if (snatchBtn) snatchBtn.style.display = loggedIn ? "inline-block" : "none";
  setText("snatchBadge", `${state.completedStep} / ${state.targetCount}`);
  if (authBtn) authBtn.textContent = loggedIn ? "Logout" : "Login / Register";

setText("drawerName", loggedIn ? (state.session.name || state.session.fullPhone) : "Guest");
  setText("drawerUid", state.session.uid || "UID:2410380");

  const drawerEl = document.getElementById("sideDrawer");
  if (drawerEl) {
    drawerEl.classList.add("rs-modern-drawer");
    const rawLabel = loggedIn ? (state.session.name || state.session.fullPhone || "M") : "G";
    const initial = String(rawLabel).trim().charAt(0).toUpperCase() || "M";
    let avatarEl = document.getElementById("rsDrawerAvatar");
    const nameEl = document.getElementById("drawerName");
    if (!avatarEl && nameEl && nameEl.parentElement) {
      const wrap = document.createElement("div");
      wrap.className = "rs-drawer-profile-left";
      avatarEl = document.createElement("div");
      avatarEl.id = "rsDrawerAvatar";
      avatarEl.className = "rs-drawer-avatar";
      nameEl.parentElement.insertBefore(wrap, nameEl);
      wrap.appendChild(avatarEl);
      wrap.appendChild(nameEl);
      const uidEl = document.getElementById("drawerUid");
      if (uidEl) wrap.appendChild(uidEl);
    }
    if (avatarEl) avatarEl.textContent = initial;
  }

  const bindSel = document.getElementById("bindMethod");
  if (bindSel) bindSel.value = state.session.bindMethod || "";
  const bindAddrInput = document.getElementById("bindAddress");
  if (bindAddrInput) bindAddrInput.value = state.session.bindAddress || "";

  const histBox = document.getElementById("historyListBox");
  if (histBox) {
    histBox.innerHTML = state.history.length
      ? state.history
          .map((h) => `<div style="padding:4px 0; border-bottom:1px dashed #e5e7eb;">${escapeHtml(h.text)} (${escapeHtml(h.time)})</div>`)
          .join("")
      : "No history yet.";
  }
}

function renderMainSections() {
  const filtered =
    state.selectedCategory === "All"
      ? state.products
      : state.products.filter((p) => p.category === state.selectedCategory);

  const threeCards = (filtered.length >= 3 ? filtered : state.products).slice(0, 3);
  const grid = document.getElementById("threeShowcaseGrid");
  if (grid) {
    grid.innerHTML = threeCards
      .map((item) => {
        const img = item.image || FALLBACK_IMG;
        return `
          <article class="showcase-tile">
            <img
              src="${img}"
              alt="${escapeHtml(item.name)}"
              class="showcase-tile-img"
              onerror="this.onerror=null;this.src='${FALLBACK_IMG}';"
            />
            <div class="showcase-tile-body">
              <div style="font-size:11px; font-weight:800; letter-spacing:1.2px; text-transform:uppercase; color:#666; margin-bottom:4px;">
                ${escapeHtml(item.tag || item.category || "FINE JEWELRY")}
              </div>
              <div style="font-size:15px; font-weight:700; color:#141414; margin-bottom:4px;">${escapeHtml(item.name)}</div>
              <div style="font-size:12px; color:#666;">$${Number(item.price || 0).toFixed(2)} &bull; ${escapeHtml(item.category || "")}</div>
            </div>
          </article>
        `;
      })
      .join("");
  }

  const setImg = (id, src) => {
    const el = document.getElementById(id);
    if (!el) return;
    el.src = src || FALLBACK_IMG;
    el.onerror = () => {
      el.onerror = null;
      el.src = FALLBACK_IMG;
    };
  };

  setImg("exploreCollectionImg", state.products[3]?.image || state.products[0]?.image);
  setImg("creativeStudioImg", state.products[2]?.image || state.products[0]?.image);
  setImg("editorialImg1", state.products[2]?.image || state.products[0]?.image);
  setImg("editorialImg2", state.products[3]?.image || state.products[0]?.image);

  const slide = EXCLUSIVE_SLIDES[state.slideIndex % EXCLUSIVE_SLIDES.length];
  const slideBox = document.getElementById("exclusiveSlideBox");
  if (slideBox) {
    const sImg = slide.image || FALLBACK_IMG;
    slideBox.innerHTML = `
      <img
        src="${sImg}"
        alt="${escapeHtml(slide.title)}"
        class="exclusive-banner-img"
        onerror="this.onerror=null;this.src='${FALLBACK_IMG}';"
      />
      <div class="exclusive-overlay-text">
        <div style="font-size:11px; letter-spacing:2px; margin-bottom:6px; text-transform:uppercase;">${escapeHtml(slide.subtitle)}</div>
        <h3>${escapeHtml(slide.title)}</h3>
        <button type="button" class="shop-collection-ghost" id="slideShopBtn">${escapeHtml(slide.cta)}</button>
      </div>
    `;
    document.getElementById("slideShopBtn")?.addEventListener("click", () => {
      state.selectedCategory = slide.filterCategory || "All";
      renderMainSections();
      document.getElementById("craftedSection")?.scrollIntoView({ behavior: "smooth" });
    });
  }

  document.querySelectorAll(".carousel-dot").forEach((dot) => {
    dot.classList.toggle("active", Number(dot.dataset.slide) === state.slideIndex);
  });
}

function renderSnatchDedicatedPage() {
  const body = document.getElementById("snatchPageBody");
  if (!body) return;

  if (state.snatchSubMode === "payout") {
    const bal = roundMoney(state.session.balance || 0);
    const hasMethod = Boolean(state.session.bindMethod);
    const hasAddress = Boolean(String(state.session.bindAddress || "").trim());
    const methodTitle = hasMethod ? getPaymentMethodLabel(state.session.bindMethod) : "Select Payment Method";

    body.innerHTML = `
      <div style="font-size:12px; color:#6b7280; margin-bottom:8px;">Snatch Orders &gt; Pay Out</div>
      <h1 style="font-size:28px; font-weight:800; margin-bottom:16px;">Pay Out</h1>
      <div style="background:#1d2d44; color:#fff; border-radius:14px; padding:22px; display:flex; justify-content:space-between; align-items:center; margin-bottom:18px;">
        <div>
          <div style="font-size:13px; color:#cbd5e1;">Available Balance</div>
          <div style="font-size:30px; font-weight:800; margin-top:4px;">&#2547; ${bal.toFixed(2)}</div>
        </div>
        <span style="font-size:28px;">&#128091;</span>
      </div>

      <div style="font-weight:700; font-size:13px; margin-bottom:8px;">Payment Method</div>
      <button
        type="button"
        id="selectPaymentMethodBtn"
        style="width:100%; text-align:left; border:1px solid ${hasMethod ? "#86efac" : "#cbd5e1"}; background:${hasMethod ? "#f0fdf4" : "#fff"}; border-radius:12px; padding:14px 16px; display:flex; justify-content:space-between; align-items:center; margin-bottom:12px; cursor:pointer;"
      >
        <div>
          <div style="font-weight:700; font-size:15px; color:#111827;">${escapeHtml(methodTitle)}</div>
          <div style="color:#4b5563; font-size:13px; margin-top:2px;">${
            hasAddress ? escapeHtml(state.session.bindAddress) : "Tap to choose bKash, Nagad, Rocket, Upay, or Bank"
          }</div>
        </div>
        <span style="color:#111827; font-weight:800; font-size:16px;">${hasMethod ? "&#10003;" : "&#9662;"}</span>
      </button>

      ${
        state.paymentPickerOpen
          ? `
            <div style="border:1px solid #cbd5e1; border-radius:12px; padding:14px; background:#f9fafb; margin-bottom:16px;">
              <div style="font-weight:700; font-size:13px; margin-bottom:10px;">Select Payment Method</div>
              <div style="display:grid; grid-template-columns:repeat(3, 1fr); gap:8px; margin-bottom:12px;">
                ${PAYMENT_METHODS.map(
                  (m) => `
                    <button
                      type="button"
                      class="btn ${state.session.bindMethod === m.value ? "btn-navy" : "btn-outline"}"
                      data-pick-method="${m.value}"
                      style="padding:10px 8px;"
                    >
                      ${m.label}
                    </button>
                  `
                ).join("")}
              </div>
              <label style="display:block; font-weight:700; font-size:12px; margin-bottom:6px;">Account / Wallet Number</label>
              <div style="display:flex; gap:8px;">
                <input
                  type="text"
                  id="inlineBindAddrInput"
                  class="input"
                  value="${escapeHtml(state.session.bindAddress || "")}"
                  placeholder="Enter account number"
                />
                <button type="button" class="btn btn-navy" id="saveInlinePaymentBtn">Save</button>
              </div>
            </div>
          `
          : ""
      }

      <form id="pagePayOutForm">
        <label style="display:block; font-weight:700; font-size:13px; margin-bottom:6px;">Pay Out Amount</label>
        <input
          type="number"
          id="pagePayOutAmt"
          class="input"
          step="0.01"
          min="0.01"
          max="${bal}"
          required
          placeholder="&#2547; Enter amount (Max: &#2547;${bal.toFixed(2)})"
          style="margin-bottom:14px;"
        />
        <button type="submit" style="width:100%; background:#090b10; color:#fff; border:none; border-radius:8px; padding:15px; font-size:15px; font-weight:700; cursor:pointer;">Pay Out</button>
      </form>
      <button type="button" class="btn btn-outline" id="backToQueueBtn" style="width:100%; margin-top:12px;">Back to Snatch Queue</button>
    `;

    document.getElementById("backToQueueBtn")?.addEventListener("click", () => switchToSnatchPage("queue"));

    document.getElementById("selectPaymentMethodBtn")?.addEventListener("click", () => {
      state.paymentPickerOpen = !state.paymentPickerOpen;
      renderSnatchDedicatedPage();
    });

    body.querySelectorAll("[data-pick-method]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.session.bindMethod = btn.dataset.pickMethod || "";
        const addrVal = document.getElementById("inlineBindAddrInput")?.value?.trim();
        if (addrVal !== undefined) state.session.bindAddress = addrVal;
        saveLocal();
        renderTopAndDrawer();
        renderSnatchDedicatedPage();
      });
    });

    document.getElementById("saveInlinePaymentBtn")?.addEventListener("click", () => {
      const addrVal = String(document.getElementById("inlineBindAddrInput")?.value || "").trim();
      if (!state.session.bindMethod) {
        return showToast("Select a payment method first.");
      }
      if (!addrVal) {
        return showToast("Enter account or wallet number.");
      }
      state.session.bindAddress = addrVal;
      state.paymentPickerOpen = false;
      addHistory(`Bound ${getPaymentMethodLabel(state.session.bindMethod)}: ${addrVal}`);
      syncCustomerDirectoryToFirebase();
      saveLocal();
      renderTopAndDrawer();
      renderSnatchDedicatedPage();
      showToast("Payment method saved.");
    });

    document.getElementById("pagePayOutForm")?.addEventListener("submit", (e) => {
      e.preventDefault();
      if (!isBatchCompleted()) {
        return showToast(`Complete all ${state.targetCount} orders first (${state.completedStep}/${state.targetCount}).`);
      }
      if (!state.session.bindMethod || !String(state.session.bindAddress || "").trim()) {
        state.paymentPickerOpen = true;
        renderSnatchDedicatedPage();
        return showToast("Please select a payment method and account number.");
      }

      const currentBalance = roundMoney(state.session.balance || 0);
      const amt = roundMoney(document.getElementById("pagePayOutAmt").value || 0);

      if (currentBalance <= 0) {
        return showToast("Your balance is 0.00. You cannot pay out.");
      }
      if (amt <= 0) {
        return showToast("Enter a valid amount.");
      }
      if (amt > currentBalance) {
        return showToast(`Cannot pay out more than balance (৳${currentBalance.toFixed(2)}).`);
      }

      state.session.balance = roundMoney(currentBalance - amt);
      state.outOfFunds = roundMoney(Number(state.outOfFunds || 0) + amt);
      addHistory(`Pay Out (${getPaymentMethodLabel(state.session.bindMethod)}) ৳${amt.toFixed(2)}`);
      syncCustomerDirectoryToFirebase();
      saveLocal();
      renderTopAndDrawer();
      renderSnatchDedicatedPage();
      showToast(`Pay Out request for ৳${amt.toFixed(2)} submitted.`);

      push(ref(db, "payouts"), {
        name: state.session.name || "",
        uid: state.session.uid || "UID:2410380",
        fullPhone: state.session.fullPhone || "member",
        method: state.session.bindMethod,
        address: state.session.bindAddress,
        amount: amt,
        createdAt: new Date().toISOString()
      }).catch(() => {});
    });
    return;
  }

  if (state.snatchSubMode === "contact") {
    const cleanWa = String(state.supportConfig.whatsappNumber || "").replace(/\D/g, "");
    const tgUrl = state.supportConfig.telegramUrl || "https://t.me/royalsunstone_support";

    body.innerHTML = `
      <div style="font-size:12px; color:#6b7280; margin-bottom:8px;">Snatch Orders &gt; Contact Us</div>
      <div style="position:relative; border-radius:10px; overflow:hidden; min-height:200px; display:grid; place-items:center; text-align:center; color:#fff; background:linear-gradient(rgba(30,27,24,0.58),rgba(30,27,24,0.68)), url('${state.products[3]?.image || FALLBACK_IMG}') center/cover; padding:22px; margin-bottom:18px;">
        <div style="background:rgba(120,118,115,0.72); border-radius:12px; padding:16px 20px; max-width:480px;">
          <h2 style="font-size:22px; font-weight:800; margin-bottom:6px;">Royal Sunstone Help Center</h2>
          <p style="font-size:13px;">Reach our official Telegram and WhatsApp support channels configured in Control Panel.</p>
        </div>
      </div>

      <h3 style="font-size:17px; font-weight:800; margin-bottom:12px;">Knowledge Base</h3>
      <a href="${escapeHtml(tgUrl)}" target="_blank" rel="noopener noreferrer" style="display:flex; align-items:center; justify-content:center; gap:10px; width:100%; background:#fff; border:1px solid #111; border-radius:6px; padding:15px; margin-bottom:12px; font-weight:700;">
        <span style="width:30px; height:30px; border-radius:50%; background:#111; color:#fff; display:inline-grid; place-items:center;">&#9992;</span>
        <span>Telegram</span>
      </a>
      <a href="https://wa.me/${escapeHtml(cleanWa)}" target="_blank" rel="noopener noreferrer" style="display:flex; align-items:center; justify-content:center; gap:10px; width:100%; background:#fff; border:1px solid #111; border-radius:6px; padding:15px; font-weight:700;">
        <span style="width:30px; height:30px; border-radius:50%; background:#111; color:#fff; display:inline-grid; place-items:center;">&#9742;</span>
        <span>WhatsApp</span>
      </a>
      <button type="button" class="btn btn-outline" id="backToQueueBtn" style="width:100%; margin-top:14px;">Back to Snatch Queue</button>
    `;
    document.getElementById("backToQueueBtn")?.addEventListener("click", () => switchToSnatchPage("queue"));
    return;
  }

  const nextStep = Math.min(state.targetCount, state.completedStep + 1);
  const nextItem = state.activeQueue[state.completedStep];
  const requiredForNext = nextItem ? getRequiredAmountForItem(nextItem) : 0;
  const currentBal = roundMoney(state.session.balance || 0);
  const usableFunds = getTotalUsableFunds();
  const insufficientBalance = state.completedStep < state.targetCount && usableFunds < requiredForNext;
  const visibleItems = state.activeQueue.slice(state.completedStep, state.completedStep + 5);

  body.innerHTML = `
    <div style="font-size:12px; color:#6b7280; margin-bottom:6px;">Home &gt; Snatch Orders</div>
    <h1 style="font-size:28px; font-weight:800; color:#111827; margin-bottom:14px;">Royal Sunstone Order</h1>

    <div class="tab-strip">
      <button type="button" class="tab-btn ${state.snatchTab === "collection" ? "active" : ""}" id="sTabCol">
        Collection (${state.targetCount})
      </button>
      <button type="button" class="tab-btn ${state.snatchTab === "description" ? "active" : ""}" id="sTabDesc">
        Description
      </button>
    </div>

    <div>
      ${visibleItems
        .map(
          (item) => `
            <div class="queue-row">
              <div class="queue-left">
                <span class="queue-num">${item.queueIndex}</span>
                <img
                  src="${item.image || FALLBACK_IMG}"
                  alt="${escapeHtml(item.name)}"
                  class="queue-thumb"
                  onerror="this.onerror=null;this.src='${FALLBACK_IMG}';"
                />
                <div>
                  <div style="font-weight:700; font-size:14px; color:#111827;">${escapeHtml(item.name)}</div>
                  <div style="font-size:12px; color:#4b5563; margin-top:3px;">
                    &#9733; ${escapeHtml(item.reviews)} &bull; Order Fund: &#2547;${getRequiredAmountForItem(item).toFixed(2)} &bull; Commission: +&#2547;${roundMoney(item.reward).toFixed(2)}
                    ${item.queueIndex <= state.completedStep ? ` &bull; <strong style="color:#15803d;">Confirmed</strong>` : ""}
                  </div>
                </div>
              </div>
              <span style="font-size:20px; color:#6b7280;">&rsaquo;</span>
            </div>
          `
        )
        .join("")}
    </div>

    <div style="padding:12px 6px; font-size:12px; color:#4b5563; background:#f9fafb; border-bottom:1px solid #eceef2;">
      Progress: <strong>${state.completedStep} / ${state.targetCount}</strong> &bull;
      Profit: <strong>&#2547; ${roundMoney(state.dailyProfit).toFixed(2)} / &#2547; ${roundMoney(state.targetProfit).toFixed(2)}</strong> &bull;
      Test Credit: <strong>&#2547; ${roundMoney(state.testCredit).toFixed(2)}</strong> &bull;
      Wallet: <strong>&#2547; ${currentBal.toFixed(2)}</strong>
    </div>

    ${
      isBatchCompleted()
        ? `
          <div style="background:#f0fdf4; border:1px solid #86efac; color:#166534; border-radius:10px; padding:12px 14px; margin-top:14px; font-size:13px; font-weight:700;">
            All ${state.targetCount} orders completed! Total profit &#2547;${roundMoney(state.dailyProfit).toFixed(2)} added. You can now Pay Out.
          </div>
        `
        : ""
    }

    ${
      insufficientBalance
        ? `
          <div class="balance-warning-box">
            Insufficient fund to confirm Order #${nextStep}. Required: &#2547;${requiredForNext.toFixed(2)}, Available (Test Credit + Wallet): &#2547;${usableFunds.toFixed(2)}.
          </div>
        `
        : ""
    }

    <div class="action-pair">
      <button type="button" class="btn btn-purple" id="sAccBtn">Account Details</button>
      <button type="button" class="btn btn-purple" id="sRecBtn">Order Record</button>
    </div>

    <button
      type="button"
      class="start-batch-btn ${insufficientBalance ? "locked" : ""}"
      id="sStartBtn"
      ${state.completedStep >= state.targetCount || state.isProcessingOrder ? "disabled" : ""}
    >
      ${
        state.completedStep >= state.targetCount
          ? `Completed ${state.targetCount} / ${state.targetCount} (Ready to Pay Out)`
          : `Start ${nextStep} / ${state.targetCount}`
      }
    </button>
  `;

  document.getElementById("sTabCol")?.addEventListener("click", () => {
    state.snatchTab = "collection";
    renderSnatchDedicatedPage();
  });
  document.getElementById("sTabDesc")?.addEventListener("click", () => {
    state.snatchTab = "description";
    renderSnatchDedicatedPage();
    showToast(`Assigned ${state.targetCount} orders with ৳${roundMoney(state.targetProfit).toFixed(2)} total commission.`);
  });
  document.getElementById("sAccBtn")?.addEventListener("click", openAccountDetailsModal);
  document.getElementById("sRecBtn")?.addEventListener("click", openOrderRecordModal);
  document.getElementById("sStartBtn")?.addEventListener("click", runAnimatedOrderConfirmation);
}

function runAnimatedOrderConfirmation() {
  if (!state.session.loggedIn) {
    openPhoneAuthModal();
    return;
  }
  if (state.isProcessingOrder || state.completedStep >= state.targetCount) return;

  const nextStep = state.completedStep + 1;
  const item = state.activeQueue[nextStep - 1] || {
    name: "Royal Sunstone Piece",
    price: 450,
    reward: roundMoney(state.targetProfit / Math.max(1, state.targetCount))
  };

  const requiredAmt = getRequiredAmountForItem(item);
  const usableFunds = getTotalUsableFunds();

  if (usableFunds < requiredAmt) {
    const shortfall = roundMoney(requiredAmt - usableFunds);
    state.outOfFunds = shortfall;
    addHistory(`Blocked #${nextStep}: Shortfall ৳${shortfall.toFixed(2)}`);
    saveLocal();
    renderSnatchDedicatedPage();
    showToast(`Insufficient fund! Need ৳${requiredAmt.toFixed(2)} (Test Credit + Wallet).`);
    return;
  }

  state.outOfFunds = 0;
  state.isProcessingOrder = true;
  renderSnatchDedicatedPage();

  const diggingEl = document.getElementById("diggingOverlay");
  const splashEl = document.getElementById("luxurySplashOverlay");

  diggingEl?.classList.add("open");

  setTimeout(() => {
    diggingEl?.classList.remove("open");
    splashEl?.classList.add("open");

    setTimeout(() => {
      splashEl?.classList.remove("open");

      if (state.completedStep < state.targetCount) {
        const stepNow = state.completedStep + 1;
        const targetItem = state.activeQueue[stepNow - 1] || item;
        const rewardAmt = roundMoney(
          targetItem.reward ?? state.targetProfit / Math.max(1, state.targetCount)
        );

        state.completedStep = stepNow;
        state.dailyProfit =
          stepNow === state.targetCount
            ? roundMoney(state.targetProfit)
            : roundMoney(Number(state.dailyProfit || 0) + rewardAmt);

        if (stepNow === state.targetCount) {
          state.session.balance = roundMoney(Number(state.session.balance || 0) + state.dailyProfit);
        }

        const ord = {
          step: stepNow,
          itemName: targetItem.name,
          requiredBalance: requiredAmt,
          fundedByTestCredit: requiredAmt,
          reward: rewardAmt,
          name: state.session.name || "",
          uid: state.session.uid || "UID:2410380",
          fullPhone: state.session.fullPhone,
          status: "Confirmed",
          createdAt: new Date().toISOString()
        };
        state.orders.unshift(ord);
        addHistory(`Confirmed #${stepNow}/${state.targetCount} (Commission +৳${rewardAmt.toFixed(2)})`);

        syncCustomerDirectoryToFirebase();
        saveLocal();
        renderTopAndDrawer();
        renderSnatchDedicatedPage();
        showToast(
          stepNow === state.targetCount
            ? `All ${state.targetCount} orders completed! Profit ৳${state.dailyProfit.toFixed(2)} credited.`
            : `Order ${stepNow} / ${state.targetCount} Confirmed! (+৳${rewardAmt.toFixed(2)})`
        );

        push(ref(db, "orders"), ord).catch(() => {});
      }

      state.isProcessingOrder = false;
      renderSnatchDedicatedPage();
    }, 1300);
  }, 1200);
}

function openModal(html) {
  const backdrop = document.getElementById("appModal");
  const box = document.getElementById("modalBox");
  if (!backdrop || !box) return;
  box.innerHTML = html;
  backdrop.classList.add("open");
  document.getElementById("modalCloseX")?.addEventListener("click", closeModal);
}

function closeModal() {
  document.getElementById("appModal")?.classList.remove("open");
}

function openPhoneAuthModal() {
    const backdrop = document.getElementById("appModal");
  const box = document.getElementById("modalBox");
  if (!backdrop || !box) return;

  box.classList.add("rs-auth-modal-box");
  box.innerHTML = `
    <div class="rs-auth-header">
      <div>
        <div class="rs-auth-kicker">Royal Sunstone Jewels</div>
        <h3 id="rsAuthHeading" class="rs-auth-title">Member Access</h3>
      </div>
      <button type="button" id="modalCloseX" class="rs-auth-close" aria-label="Close">&times;</button>
    </div>

    <div class="rs-auth-body">
      <div class="rs-auth-tabs" role="tablist">
        <button type="button" id="rsTabLogin" class="rs-auth-tab-btn active">Sign In</button>
        <button type="button" id="rsTabRegister" class="rs-auth-tab-btn">Create Account</button>
      </div>

      <form id="mLoginForm">
        <div class="rs-field-group">
          <label class="rs-field-label" for="mLoginPhone">Phone Number</label>
          <div class="rs-phone-box">
            <select id="mLoginCode" class="rs-phone-select" data-country-select="1">
              <option value="+880" selected>BAN (+880)</option>
              <option value="+91">IND (+91)</option>
              <option value="+1">USA (+1)</option>
            </select>
            <input type="tel" id="mLoginPhone" class="rs-phone-input" required placeholder="017XXXXXXXX" />
          </div>
        </div>

        <div class="rs-field-group">
          <label class="rs-field-label" for="mLoginPass">Password</label>
          <div class="rs-input-wrap">
            <input type="password" id="mLoginPass" class="rs-modern-input" required placeholder="Enter your password" />
            <button type="button" class="rs-eye-btn" data-toggle-pass="mLoginPass">Show</button>
          </div>
        </div>

        <button type="submit" class="rs-submit-primary">Sign In</button>

        <div class="rs-auth-switch-note">
          New member?
          <button type="button" id="rsGoRegister" class="rs-auth-link-btn">Register now</button>
        </div>
      </form>

      <form id="mRegForm" style="display:none;">
        <div class="rs-field-group">
          <label class="rs-field-label" for="mRegName">Full Name</label>
          <input type="text" id="mRegName" class="rs-modern-input" required placeholder="Enter customer full name" />
        </div>

        <div class="rs-field-group">
          <label class="rs-field-label" for="mRegPhone">Phone Number</label>
          <div class="rs-phone-box">
            <select id="mRegCode" class="rs-phone-select" data-country-select="1">
              <option value="+880" selected>BAN (+880)</option>
              <option value="+91">IND (+91)</option>
              <option value="+1">USA (+1)</option>
            </select>
            <input type="tel" id="mRegPhone" class="rs-phone-input" required placeholder="017XXXXXXXX" />
          </div>
        </div>

        <div class="rs-field-group">
          <label class="rs-field-label" for="mRegPass">Password</label>
          <div class="rs-input-wrap">
            <input type="password" id="mRegPass" class="rs-modern-input" required minlength="6" placeholder="Create password (6+ chars)" />
            <button type="button" class="rs-eye-btn" data-toggle-pass="mRegPass">Show</button>
          </div>
        </div>

        <div class="rs-field-group">
          <label class="rs-field-label" for="mRegConfirmPass">Confirm Password</label>
          <div class="rs-input-wrap">
            <input type="password" id="mRegConfirmPass" class="rs-modern-input" required minlength="6" placeholder="Re-enter password" />
            <button type="button" class="rs-eye-btn" data-toggle-pass="mRegConfirmPass">Show</button>
          </div>
        </div>

        <button type="submit" class="rs-submit-gold">Create Account</button>

        <div class="rs-auth-switch-note">
          Already registered?
          <button type="button" id="rsGoLogin" class="rs-auth-link-btn">Sign in</button>
        </div>
      </form>
    </div>
  `;

  if (typeof populateAllCountrySelects === "function") {
    populateAllCountrySelects(box);
  }

  backdrop.classList.add("open");

  const loginForm = document.getElementById("mLoginForm");
  const regForm = document.getElementById("mRegForm");
  const tabLogin = document.getElementById("rsTabLogin");
  const tabRegister = document.getElementById("rsTabRegister");
  const heading = document.getElementById("rsAuthHeading");

  function setAuthMode(mode) {
    const isReg = mode === "register";
    loginForm.style.display = isReg ? "none" : "block";
    regForm.style.display = isReg ? "block" : "none";
    tabLogin.classList.toggle("active", !isReg);
    tabRegister.classList.toggle("active", isReg);
    if (heading) {
      heading.textContent = isReg ? "Create Account" : "Sign In";
    }
  }

  tabLogin?.addEventListener("click", () => setAuthMode("login"));
  tabRegister?.addEventListener("click", () => setAuthMode("register"));
  document.getElementById("rsGoRegister")?.addEventListener("click", () => setAuthMode("register"));
  document.getElementById("rsGoLogin")?.addEventListener("click", () => setAuthMode("login"));

  box.querySelectorAll("[data-toggle-pass]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const targetInput = document.getElementById(btn.dataset.togglePass);
      if (!targetInput) return;
      const show = targetInput.type === "password";
      targetInput.type = show ? "text" : "password";
      btn.textContent = show ? "Hide" : "Show";
    });
  });

  document.getElementById("modalCloseX")?.addEventListener("click", () => {
    box.classList.remove("rs-auth-modal-box");
    closeModal();
  });

  const handleLogin = (code, rawPhone, pass) => {
    const check = validatePhoneByCountry(code, rawPhone);
    if (!check.valid) {
      showToast(check.message);
      return;
    }
    const fullPhone = buildFullPhone(code, check.clean);
    const existing = state.userProfilesMap[fullPhone];

    if (!existing) {
      showToast("Account not found. Please register first.");
      return;
    }
    if (existing.password && existing.password !== pass) {
      showToast("Incorrect password.");
      return;
    }

    state.session.loggedIn = true;
    state.session.name = existing.name || "Member";
    state.session.countryCode = code;
    state.session.phone = check.clean;
    state.session.fullPhone = fullPhone;

    loadProfileIntoState(fullPhone);
    syncCustomerDirectoryToFirebase();
    addHistory(`Login: ${state.session.name} (${fullPhone})`);
    saveLocal();
    renderTopAndDrawer();
    box.classList.remove("rs-auth-modal-box");
    closeModal();
    switchToMainPage();
    showToast(`Welcome ${state.session.name}`);
  };

  const handleRegister = (code, rawPhone, pass, confirmPass, customerName) => {
    const cleanName = String(customerName || "").trim();
    if (!cleanName) {
      showToast("Please enter your full name.");
      return;
    }

    const check = validatePhoneByCountry(code, rawPhone);
    if (!check.valid) {
      showToast(check.message);
      return;
    }

    if (pass !== confirmPass) {
      showToast("Password and Confirm Password do not match.");
      return;
    }

    const fullPhone = buildFullPhone(code, check.clean);
    if (isPhoneAlreadyRegistered(fullPhone, check.clean)) {
      showToast("Already registered with this phone number.");
      return;
    }

    state.userProfilesMap[fullPhone] = createFreshProfile(
      fullPhone,
      pass,
      NEW_USER_STARTING_BALANCE,
      cleanName
    );

    state.session.loggedIn = true;
    state.session.name = cleanName;
    state.session.countryCode = code;
    state.session.phone = check.clean;
    state.session.fullPhone = fullPhone;

    loadProfileIntoState(fullPhone);
    syncCustomerDirectoryToFirebase();
    addHistory(`Register: ${cleanName} (${fullPhone})`);
    saveLocal();
    renderTopAndDrawer();
    box.classList.remove("rs-auth-modal-box");
    closeModal();
    switchToMainPage();
    showToast(`Registered & welcome ${cleanName}`);
  };

  loginForm?.addEventListener("submit", (e) => {
    e.preventDefault();
    handleLogin(
      document.getElementById("mLoginCode").value,
      document.getElementById("mLoginPhone").value,
      document.getElementById("mLoginPass").value
    );
  });

  regForm?.addEventListener("submit", (e) => {
    e.preventDefault();
    handleRegister(
      document.getElementById("mRegCode").value,
      document.getElementById("mRegPhone").value,
      document.getElementById("mRegPass").value,
      document.getElementById("mRegConfirmPass").value,
      document.getElementById("mRegName").value
    );
  });
}

function openAccountDetailsModal() {
  const bal = roundMoney(state.session.balance || 0);
  const profit = roundMoney(state.dailyProfit || 0);
  const outAmt = roundMoney(state.outOfFunds || 0);
  const creditAmt = roundMoney(state.testCredit ?? DEFAULT_TEST_CREDIT);

  openModal(`
    <div style="background:#cbd5e1; padding:16px 20px; display:flex; justify-content:space-between; align-items:center;">
      <h3 style="font-size:19px; font-weight:700; margin:0 auto;">Account Details</h3>
      <button type="button" id="modalCloseX" style="background:none; border:none; font-size:22px; cursor:pointer;">&times;</button>
    </div>
    <div style="padding:22px;">
      <div style="display:grid; grid-template-columns:1fr 1fr; gap:18px 24px; margin-bottom:22px;">
        <div>
          <div style="font-size:12px; color:#4b5563;">Available Balance</div>
          <div style="font-size:17px; font-weight:700;">${bal.toFixed(2)}</div>
        </div>
        <div>
          <div style="font-size:12px; color:#4b5563;">Daily Profit</div>
          <div style="font-size:17px; font-weight:700;">${profit.toFixed(2)}</div>
        </div>
        <div>
          <div style="font-size:12px; color:#4b5563;">Out of funds</div>
          <div style="font-size:17px; font-weight:700;">${outAmt.toFixed(2)}</div>
        </div>
        <div>
          <div style="font-size:12px; color:#4b5563;">Current Digging Order</div>
          <div style="font-size:17px; font-weight:700;">${state.completedStep} / ${state.targetCount}</div>
        </div>
        <div>
          <div style="font-size:12px; color:#4b5563;">Test Credit</div>
          <div style="font-size:17px; font-weight:700;">${creditAmt.toLocaleString("en-US", { minimumFractionDigits: 2 })}</div>
        </div>
      </div>
      <button type="button" class="btn btn-navy" id="accCloseBtn" style="width:100%; padding:13px; font-size:15px;">Close</button>
    </div>
  `);
  document.getElementById("accCloseBtn")?.addEventListener("click", closeModal);
}

function openOrderRecordModal() {
  const rows = state.orders.length
    ? state.orders
        .map(
          (o) => `
            <div style="border:1px solid #e5e7eb; border-radius:8px; padding:10px; margin-bottom:8px; background:#faf8f5;">
              <div style="font-weight:700; font-size:13px;">#${escapeHtml(o.step)} ${escapeHtml(o.itemName)}</div>
              <div style="font-size:12px; color:#4b5563;">Confirmed &bull; Commission: +৳${roundMoney(o.reward).toFixed(2)}</div>
            </div>
          `
        )
        .join("")
    : `<p style="font-size:13px; color:#6b7280;">No order records yet.</p>`;

  openModal(`
    <div style="background:#cbd5e1; padding:16px 20px; display:flex; justify-content:space-between; align-items:center;">
      <h3 style="font-size:19px; font-weight:700; margin:0 auto;">Order Record</h3>
      <button type="button" id="modalCloseX" style="background:none; border:none; font-size:22px; cursor:pointer;">&times;</button>
    </div>
    <div style="padding:20px; max-height:360px; overflow-y:auto;">
      ${rows}
      <button type="button" class="btn btn-navy" id="recCloseBtn" style="width:100%; margin-top:10px;">Close</button>
    </div>
  `);
  document.getElementById("recCloseBtn")?.addEventListener("click", closeModal);
}

function handleLogoutAction() {
  saveLocal();
  resetGuestViewState();
  switchToMainPage();
  saveLocal();
  renderTopAndDrawer();
  showToast("Logged out.");
}

function bindEvents() {
  if (bindEvents._bound) return;
  bindEvents._bound = true;

  loadLocal();

  const drawer = document.getElementById("sideDrawer");
  const backdrop = document.getElementById("drawerBackdrop");
  const openDrawer = () => {
    drawer?.classList.add("open");
    backdrop?.classList.add("open");
  };
  const closeDrawer = () => {
    drawer?.classList.remove("open");
    backdrop?.classList.remove("open");
  };

  document.getElementById("menu3LineBtn")?.addEventListener("click", openDrawer);
  document.getElementById("snatchPageMenuBtn")?.addEventListener("click", openDrawer);
  document.getElementById("closeDrawerBtn")?.addEventListener("click", closeDrawer);
  backdrop?.addEventListener("click", closeDrawer);

  document.getElementById("backToStoreBtn")?.addEventListener("click", switchToMainPage);
  document.getElementById("brandHomeBtn")?.addEventListener("click", switchToMainPage);

  document.getElementById("heroShopNowBtn")?.addEventListener("click", () => {
    document.getElementById("craftedSection")?.scrollIntoView({ behavior: "smooth" });
  });
  document.getElementById("heroScrollDownBtn")?.addEventListener("click", () => {
    document.getElementById("craftedSection")?.scrollIntoView({ behavior: "smooth" });
  });

  document.querySelectorAll(".top-cat-nav [data-cat]").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.selectedCategory = btn.dataset.cat || "All";
      renderMainSections();
      document.getElementById("craftedSection")?.scrollIntoView({ behavior: "smooth" });
    });
  });

  document.querySelectorAll("[data-filter-scroll]").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.selectedCategory = btn.dataset.filterScroll || "All";
      renderMainSections();
      document.getElementById("craftedSection")?.scrollIntoView({ behavior: "smooth" });
    });
  });

  document.getElementById("prevSlideBtn")?.addEventListener("click", () => {
    state.slideIndex = (state.slideIndex - 1 + EXCLUSIVE_SLIDES.length) % EXCLUSIVE_SLIDES.length;
    renderMainSections();
  });
  document.getElementById("nextSlideBtn")?.addEventListener("click", () => {
    state.slideIndex = (state.slideIndex + 1) % EXCLUSIVE_SLIDES.length;
    renderMainSections();
  });
  document.querySelectorAll(".carousel-dot").forEach((dot) => {
    dot.addEventListener("click", () => {
      state.slideIndex = Number(dot.dataset.slide || 0);
      renderMainSections();
    });
  });

  const requireLogin = (fn) => {
    if (!state.session.loggedIn) {
      openPhoneAuthModal();
      return;
    }
    fn();
  };

  document.getElementById("topAuthBtn")?.addEventListener("click", () => {
    if (state.session.loggedIn) {
      handleLogoutAction();
    } else {
      openPhoneAuthModal();
    }
  });

  document.getElementById("topSnatchBtn")?.addEventListener("click", () => requireLogin(() => switchToSnatchPage("queue")));
  document.getElementById("navSnatchOrdersBtn")?.addEventListener("click", () => requireLogin(() => switchToSnatchPage("queue")));
  document.getElementById("footerSnatchLink")?.addEventListener("click", () => requireLogin(() => switchToSnatchPage("queue")));

  document.getElementById("headerContactBtn")?.addEventListener("click", () => switchToSnatchPage("contact"));
  document.getElementById("navContactUsBtn")?.addEventListener("click", () => switchToSnatchPage("contact"));
  document.getElementById("footerContactLink")?.addEventListener("click", () => switchToSnatchPage("contact"));

  document.getElementById("drawerBuyInBtn")?.addEventListener("click", () => {
    closeDrawer();
    requireLogin(() => switchToSnatchPage("queue"));
  });
  document.getElementById("drawerPayOutTile")?.addEventListener("click", () => {
    closeDrawer();
    requireLogin(() => switchToSnatchPage("payout"));
  });
  document.getElementById("drawerContactTile")?.addEventListener("click", () => {
    closeDrawer();
    switchToSnatchPage("contact");
  });
  document.getElementById("drawerAccountTile")?.addEventListener("click", () => {
    closeDrawer();
    requireLogin(() => openAccountDetailsModal());
  });

  document.querySelectorAll(".menu-row-btn[data-acc]").forEach((row) => {
    row.addEventListener("click", () => {
      document.getElementById(`acc-${row.dataset.acc}`)?.classList.toggle("open");
    });
  });

  document.getElementById("bindAccountForm")?.addEventListener("submit", (e) => {
    e.preventDefault();
    state.session.bindMethod = document.getElementById("bindMethod").value;
    state.session.bindAddress = document.getElementById("bindAddress").value.trim();
    addHistory(`Bound ${getPaymentMethodLabel(state.session.bindMethod)}: ${state.session.bindAddress}`);
    syncCustomerDirectoryToFirebase();
    saveLocal();
    renderTopAndDrawer();
    if (state.pageMode === "snatch") renderSnatchDedicatedPage();
    showToast("Collection address saved.");
  });

  document.getElementById("checkInBtn")?.addEventListener("click", () => {
    state.session.balance = roundMoney(Number(state.session.balance || 0) + 10);
    addHistory("Check In +৳10.00");
    syncCustomerDirectoryToFirebase();
    saveLocal();
    renderTopAndDrawer();
    showToast("Daily check-in claimed (+৳10.00)");
  });

  document.getElementById("changePassForm")?.addEventListener("submit", (e) => {
    e.preventDefault();
    if (!state.session.loggedIn || !state.session.fullPhone) {
      showToast("Please login first.");
      return;
    }

    const prof = state.userProfilesMap[state.session.fullPhone];
    const currentInput = document.getElementById("currentPassField")?.value || "";
    const newPass = document.getElementById("newPassField")?.value || "";

    if (!prof || prof.password !== currentInput) {
      showToast("Current password is incorrect.");
      return;
    }

    if (newPass.length < 6) {
      showToast("New password must be at least 6 characters.");
      return;
    }

    prof.password = newPass;
    e.target.reset();
    addHistory("Password changed");
    saveLocal();
    showToast("Password updated.");
  });

  document.getElementById("drawerSignOutBtn")?.addEventListener("click", () => {
    closeDrawer();
    handleLogoutAction();
  });

  document.getElementById("newsletterForm")?.addEventListener("submit", (e) => {
    e.preventDefault();
    const email = document.getElementById("newsletterEmail").value.trim();
    if (!email) return;
    e.target.reset();
    showToast("Subscribed to Royal Sunstone updates.");
    push(ref(db, "newsletter"), { email, at: new Date().toISOString() }).catch(() => {});
  });

  document.getElementById("appModal")?.addEventListener("click", (e) => {
    if (e.target.id === "appModal") closeModal();
  });
}

function watchCustomerNotices() {
  const fullPhone = state?.session?.fullPhone || "";
  if (!state?.session?.loggedIn || !fullPhone) return;

  const rawDigits = String(fullPhone).replace(/\D/g, "");
  const normalizedKey = rawDigits.replace(/^0+/, "");
  const candidateKeys = Array.from(new Set([normalizedKey, rawDigits].filter(Boolean)));

  candidateKeys.forEach((pKey) => {
    const noticeRef = ref(db, `customer_notices/${pKey}`);
    onValue(noticeRef, (snap) => {
      if (!snap.exists()) return;
      const notice = snap.val();
      const updatedAt = notice.updatedAt || "";
      const seenKey = `rs_seen_notice_${pKey}`;
      const lastSeen = localStorage.getItem(seenKey) || "";

      if (updatedAt && updatedAt !== lastSeen) {
        localStorage.setItem(seenKey, updatedAt);

        const title = notice.title || "Admin Notice";
        const message = notice.message || "";

        if (typeof showToast === "function") {
          showToast(`${title}: ${message}`);
        }

        const backdrop = document.getElementById("appModal");
        const box = document.getElementById("modalBox");
        if (backdrop && box) {
          box.classList.remove("rs-auth-modal-box");
          box.innerHTML = `
            <div style="padding:4px 2px;">
              <div style="font-size:11px; font-weight:800; letter-spacing:0.6px; text-transform:uppercase; color:#b88a3b; margin-bottom:4px;">Royal Sunstone Jewels</div>
              <h3 style="margin:0 0 10px; font-size:18px; color:#0c172a;">${escapeHtml(title)}</h3>
              <p style="margin:0 0 16px; font-size:14px; line-height:1.5; color:#27272a; white-space:pre-line;">${escapeHtml(message)}</p>
              <button type="button" id="rsCloseNoticeBtn" class="btn btn-navy" style="width:100%;">Got It</button>
            </div>
          `;
          backdrop.classList.add("open");
          document.getElementById("rsCloseNoticeBtn")?.addEventListener("click", () => {
            backdrop.classList.remove("open");
          });
        }

        if (typeof addHistory === "function") {
          addHistory(`Notice: ${title}`);
          if (typeof saveLocal === "function") saveLocal();
        }
      }
    });
  });
}

export function renderAllViews() {
  bindEvents();
  renderTopAndDrawer();
  watchCustomerNotices();
  renderMainSections();
  if (state.pageMode === "snatch") renderSnatchDedicatedPage();
}
export function initChatListener() {}

export function initFirebaseSync() {
  try {
    onValue(ref(db, "registered_customers"), (snap) => {
      const map = {};
      if (snap.exists()) {
        Object.entries(snap.val()).forEach(([key, val]) => {
          if (!val) return;
          const pKey = normalizePhone(val.phone || key);
          if (pKey) {
            map[pKey] = {
              name: String(val.name || "").trim(),
              uid: String(val.uid || "UID:2410380").trim(),
              phone: pKey,
              fullPhone: val.fullPhone || `+${pKey}`,
              balance: roundMoney(val.balance || 0),
              completedStep: Number(val.completedStep || 0)
            };
          }
        });
      }
      state.remoteCustomersMap = map;
    });

    onValue(ref(db, "support_config"), (snap) => {
      if (!snap.exists()) return;
      const cfg = snap.val();
      state.supportConfig = {
        telegramUrl: cfg.telegramUrl || state.supportConfig.telegramUrl,
        whatsappNumber: cfg.whatsappNumber || state.supportConfig.whatsappNumber
      };
      saveLocal();
      if (state.pageMode === "snatch" && state.snatchSubMode === "contact") {
        renderSnatchDedicatedPage();
      }
    });

    onValue(ref(db, "products"), (snap) => {
      if (!snap.exists()) return;
      const raw = snap.val();
      const list = Array.isArray(raw)
        ? raw.filter(Boolean)
        : Object.entries(raw).map(([id, item]) => ({ id, ...item }));
      if (list.length > 0) {
        state.products = list;
        applyUserOrderAssignment();
        saveLocal();
        renderMainSections();
        if (state.pageMode === "snatch") renderSnatchDedicatedPage();
      }
    });

    onValue(ref(db, "user_order_assignments"), (snap) => {
      if (!snap.exists()) return;
      const raw = snap.val();
      const map = {};
      Object.entries(raw).forEach(([key, val]) => {
        if (!val) return;
        const cleanKey = normalizePhone(val.phone || key);
        if (cleanKey) {
          map[cleanKey] = {
            phone: cleanKey,
            orderCount: Math.max(1, Number(val.orderCount || DEFAULT_BATCH_COUNT)),
            stopBalanceAtOrder: val.stopBalanceAtOrder ? Number(val.stopBalanceAtOrder) : null,
            totalProfit: roundMoney(val.totalProfit ?? DEFAULT_BATCH_PROFIT),
            requiredBalance: roundMoney(val.requiredBalance || 0),
            commissionRatios: Array.isArray(val.commissionRatios) ? val.commissionRatios : null,
            stepPrices: Array.isArray(val.stepPrices) ? val.stepPrices : [],
            stepCommissions: Array.isArray(val.stepCommissions) ? val.stepCommissions : [],
            updatedAt: val.updatedAt || ""
          };
        }
      });
      state.assignedOrdersMap = map;
      applyUserOrderAssignment();
      saveLocal();
      renderTopAndDrawer();
      if (state.pageMode === "snatch") renderSnatchDedicatedPage();
    });

    onValue(ref(db, "user_balance_adjustments"), (snap) => {
      if (!snap.exists() || !state.session.loggedIn) return;
      const phoneKey = normalizePhone(state.session.fullPhone || state.session.phone);
      if (!phoneKey) return;

      const fullPhone = state.session.fullPhone;
      const prof = state.userProfilesMap[fullPhone];
      const appliedIds = new Set(Array.isArray(prof?.appliedAdjustmentIds) ? prof.appliedAdjustmentIds : []);

      let changed = false;
      Object.entries(snap.val()).forEach(([adjId, adj]) => {
        if (!adj || appliedIds.has(adjId)) return;
        const targetPhone = normalizePhone(adj.phone);
        if (targetPhone !== phoneKey) return;

        const amt = roundMoney(adj.amount || 0);
        if (!(amt > 0)) return;

        appliedIds.add(adjId);
        if (adj.action === "deduct") {
          state.session.balance = Math.max(0, roundMoney(Number(state.session.balance || 0) - amt));
          addHistory(`Admin Deducted -৳${amt.toFixed(2)}`);
        } else {
          state.session.balance = roundMoney(Number(state.session.balance || 0) + amt);
          addHistory(`Deposit +৳${amt.toFixed(2)}`);
        }
        changed = true;
      });

      if (changed) {
        if (state.userProfilesMap[fullPhone]) {
          state.userProfilesMap[fullPhone].appliedAdjustmentIds = Array.from(appliedIds);
        }
        syncCustomerDirectoryToFirebase();
        saveLocal();
        renderTopAndDrawer();
        if (state.pageMode === "snatch") renderSnatchDedicatedPage();
      }
    });
  } catch (_) {}
}

const COUNTRY_CODES_LIST = [
  { code: "+880", label: "BAN (+880)" },
  { code: "+91", label: "IND (+91)" },
  { code: "+92", label: "PAK (+92)" },
  { code: "+966", label: "KSA (+966)" },
  { code: "+971", label: "UAE (+971)" },
  { code: "+974", label: "QAT (+974)" },
  { code: "+965", label: "KWT (+965)" },
  { code: "+968", label: "OMN (+968)" },
  { code: "+973", label: "BHR (+973)" },
  { code: "+60", label: "MYS (+60)" },
  { code: "+65", label: "SGP (+65)" },
  { code: "+44", label: "UK (+44)" },
  { code: "+1", label: "USA/CAN (+1)" },
  { code: "+61", label: "AUS (+61)" },
  { code: "+39", label: "ITA (+39)" },
  { code: "+49", label: "DEU (+49)" },
  { code: "+33", label: "FRA (+33)" },
  { code: "+34", label: "ESP (+34)" },
  { code: "+81", label: "JPN (+81)" },
  { code: "+82", label: "KOR (+82)" },
  { code: "+90", label: "TUR (+90)" },
  { code: "+20", label: "EGY (+20)" },
  { code: "+27", label: "ZAF (+27)" },
  { code: "+62", label: "IDN (+62)" },
  { code: "+66", label: "THA (+66)" },
  { code: "+977", label: "NPL (+977)" },
  { code: "+94", label: "LKA (+94)" }
];

function populateAllCountrySelects(root = document) {
  const selects = root.querySelectorAll("select");
  selects.forEach((sel) => {
    const firstOpt = sel.options[0]?.textContent || "";
    const isPhoneCodeSelect =
      sel.dataset.countrySelect === "1" ||
      firstOpt.includes("+880") ||
      firstOpt.includes("BAN");

    if (!isPhoneCodeSelect || sel.dataset.populated === "1") return;

    const currentVal = sel.value || "+880";
    sel.innerHTML = COUNTRY_CODES_LIST.map(
      (c) => `<option value="${c.code}">${c.label}</option>`
    ).join("");
    sel.value = COUNTRY_CODES_LIST.some((c) => c.code === currentVal)
      ? currentVal
      : "+880";
    sel.dataset.populated = "1";
  });
}

function setupRegisterFirstAuthLayout() {
  if (document.querySelector(".rs-auth-modal-box")) return;
  populateAllCountrySelects(document);

  const forms = Array.from(document.querySelectorAll("form")).filter((f) => {
    const hasPassword = Boolean(f.querySelector("input[type='password']"));
    const hasNameInput = Boolean(
      f.querySelector("input[placeholder*='name' i], input[name*='name' i], input[id*='name' i]")
    );
    return hasPassword || hasNameInput;
  });

  if (forms.length < 2) return;

  const modalBox =
    forms[0].closest(".modal, .modal-card, .modal-content, .auth-modal, .dialog, [role='dialog']") ||
    forms[0].parentElement;

  if (!modalBox || modalBox.dataset.authArranged === "1") return;

  const loginForm = forms.find((f) => !f.querySelector("input[placeholder*='name' i], input[name*='name' i], input[id*='name' i]")) || forms[0];
  const registerForm = forms.find((f) => f !== loginForm) || forms[1];

  Array.from(modalBox.children).forEach((child) => {
    const txt = (child.textContent || "").trim();
    if (
      child !== loginForm &&
      child !== registerForm &&
      !child.contains(loginForm) &&
      !child.contains(registerForm) &&
      (txt.includes("Don't have an account") || txt.includes("Already have an account"))
    ) {
      child.style.display = "none";
    }
  });

  const switchBar = document.createElement("div");
  switchBar.style.cssText =
    "margin-top: 14px; padding-top: 12px; border-top: 1px solid #e5e7eb; text-align: center; font-size: 13.5px; color: #374151;";

  function setModalHeading(text) {
    const headings = Array.from(modalBox.querySelectorAll("h1, h2, h3, h4"));
    const mainHeading = headings.find((h) => {
      const t = (h.textContent || "").trim().toLowerCase();
      return t === "login" || t === "register" || t === "sign in";
    }) || headings[0];
    if (mainHeading) mainHeading.textContent = text;
  }

  function showRegisterView() {
    setModalHeading("Register");
    registerForm.style.display = "block";
    loginForm.style.display = "none";
    switchBar.innerHTML = `Already have an account? <button type="button" id="rsSwitchToLogin" style="background:none;border:none;color:#0f172a;font-weight:700;text-decoration:underline;cursor:pointer;padding:0 2px;">Login</button>`;
    document.getElementById("rsSwitchToLogin").onclick = showLoginView;
  }

  function showLoginView() {
    setModalHeading("Login");
    loginForm.style.display = "block";
    registerForm.style.display = "none";
    switchBar.innerHTML = `Don't have an account? <button type="button" id="rsSwitchToRegister" style="background:none;border:none;color:#0f172a;font-weight:700;text-decoration:underline;cursor:pointer;padding:0 2px;">Register</button>`;
    document.getElementById("rsSwitchToRegister").onclick = showRegisterView;
  }

  if (registerForm.parentNode === loginForm.parentNode) {
    registerForm.parentNode.insertBefore(registerForm, loginForm);
  }
  loginForm.parentNode.appendChild(switchBar);
  modalBox.dataset.authArranged = "1";

  showRegisterView();
}

const DAILY_SLIDESHOW_THEMES = [
  {
    dayName: "SUNDAY",
    slides: [
      {
        badge: "SUNDAY ROYAL OFFER",
        headline: "ROYAL SUNSTONE",
        subTop: "UP TO",
        bigText: "45% OFF*",
        bottomText: "HANDCRAFTED RINGS & NECKLACES",
        desc: "Exclusive Sunday sparkle across luminous sunstone pieces.",
        accent: "#f59e0b",
        overlay: "linear-gradient(125deg, rgba(12, 23, 42, 0.78), rgba(107, 17, 27, 0.62))",
        bgImage: "./images/product-1.jpg"
      },
      {
        badge: "CURATED SHOWCASE",
        headline: "TIMELESS CRAFT",
        subTop: "LIMITED EDITION",
        bigText: "SUNSTONE",
        bottomText: "PRECISION CUT & RADIANT FINISH",
        desc: "Every piece is crafted to catch light from every angle.",
        accent: "#fbbf24",
        overlay: "linear-gradient(125deg, rgba(24, 16, 6, 0.8), rgba(180, 138, 59, 0.56))",
        bgImage: "./images/product-6.jpg"
      },
      {
        badge: "MEMBER PRIVILEGE",
        headline: "VIP REWARDS",
        subTop: "EARN EXTRA",
        bigText: "BONUS*",
        bottomText: "DAILY ORDER & COLLECTION PERKS",
        desc: "Unlock smooth order confirmations and curated daily privileges.",
        accent: "#38bdf8",
        overlay: "linear-gradient(125deg, rgba(15, 23, 42, 0.82), rgba(30, 58, 138, 0.58))",
        bgImage: "./images/product-14.jpg"
      },
      {
        badge: "FINE GEMSTONES",
        headline: "PURE BRILLIANCE",
        subTop: "AUTHENTIC",
        bigText: "JEWELRY",
        bottomText: "BRACELETS, EARRINGS & PENDANTS",
        desc: "Sophisticated designs made to elevate your signature style.",
        accent: "#fda4af",
        overlay: "linear-gradient(125deg, rgba(28, 14, 24, 0.8), rgba(136, 19, 55, 0.6))",
        bgImage: "./images/product-22.jpg"
      }
    ]
  },
  {
    dayName: "MONDAY",
    slides: [
      {
        badge: "MONDAY FLASH DEAL",
        headline: "GOLDEN WEEK",
        subTop: "FLAT",
        bigText: "35% OFF*",
        bottomText: "FINE GOLD & SUNSTONE EDIT",
        desc: "Kick off Monday with bold brilliance and special savings.",
        accent: "#fbbf24",
        overlay: "linear-gradient(125deg, rgba(24, 16, 6, 0.8), rgba(180, 138, 59, 0.6))",
        bgImage: "./images/product-12.jpg"
      },
      {
        badge: "NEW ARRIVAL SPOTLIGHT",
        headline: "ROYAL RINGS",
        subTop: "FRESH DROP",
        bigText: "200 ITEMS",
        bottomText: "SIGNATURE GEMSTONE GALLERY",
        desc: "Explore freshly curated rings and statement pieces.",
        accent: "#f59e0b",
        overlay: "linear-gradient(125deg, rgba(12, 23, 42, 0.78), rgba(15, 118, 110, 0.58))",
        bgImage: "./images/product-18.jpg"
      },
      {
        badge: "INSTANT ACCESS",
        headline: "SNATCH READY",
        subTop: "FAST QUEUE",
        bigText: "25 ORDERS",
        bottomText: "SMOOTH & REWARDING WORKFLOW",
        desc: "Confirm orders effortlessly with real-time progress.",
        accent: "#5eead4",
        overlay: "linear-gradient(125deg, rgba(10, 15, 29, 0.82), rgba(12, 74, 110, 0.6))",
        bgImage: "./images/product-31.jpg"
      }
    ]
  },
  {
    dayName: "TUESDAY",
    slides: [
      {
        badge: "TUESDAY VIP DROP",
        headline: "LUXURY EDIT",
        subTop: "UP TO",
        bigText: "50% OFF*",
        bottomText: "EARRINGS, CHAINS & BRACELETS",
        desc: "High-impact Tuesday offers on luminous statement jewelry.",
        accent: "#38bdf8",
        overlay: "linear-gradient(125deg, rgba(15, 23, 42, 0.8), rgba(30, 58, 138, 0.62))",
        bgImage: "./images/product-25.jpg"
      },
      {
        badge: "ARTISAN CRAFTSMANSHIP",
        headline: "RADIANT GOLD",
        subTop: "HAND FINISHED",
        bigText: "ROYALTY",
        bottomText: "WARM TONES & TIMELESS CHARM",
        desc: "Crafted for unforgettable occasions and everyday elegance.",
        accent: "#facc15",
        overlay: "linear-gradient(125deg, rgba(28, 18, 8, 0.8), rgba(146, 64, 14, 0.62))",
        bgImage: "./images/product-37.jpg"
      },
      {
        badge: "EXCLUSIVE CONCIERGE",
        headline: "DIRECT SUPPORT",
        subTop: "24/7 CARE",
        bigText: "VIP HELP",
        bottomText: "INSTANT GUIDANCE & ASSISTANCE",
        desc: "Dedicated support whenever you need help with orders or account.",
        accent: "#a5f3fc",
        overlay: "linear-gradient(125deg, rgba(12, 23, 42, 0.8), rgba(107, 17, 27, 0.6))",
        bgImage: "./images/product-45.jpg"
      }
    ]
  },
  {
    dayName: "WEDNESDAY",
    slides: [
      {
        badge: "MIDWEEK SPARKLE",
        headline: "MIDWEEK DEAL",
        subTop: "SAVE UP TO",
        bigText: "40% OFF*",
        bottomText: "NECKLACES & PENDANT SETS",
        desc: "Midweek brilliance designed to brighten your showcase.",
        accent: "#fda4af",
        overlay: "linear-gradient(125deg, rgba(20, 12, 28, 0.8), rgba(136, 19, 55, 0.62))",
        bgImage: "./images/product-40.jpg"
      },
      {
        badge: "GEMSTONE FOCUS",
        headline: "SUNSTONE GLOW",
        subTop: "LUMINOUS",
        bigText: "SHIMMER",
        bottomText: "NATURAL GOLDEN REFLECTIONS",
        desc: "Authentic sunstone beauty paired with refined settings.",
        accent: "#fcd34d",
        overlay: "linear-gradient(125deg, rgba(12, 23, 42, 0.78), rgba(180, 138, 59, 0.58))",
        bgImage: "./images/product-52.jpg"
      },
      {
        badge: "DAILY CHECK-IN PERK",
        headline: "STAY ACTIVE",
        subTop: "CONSISTENT",
        bigText: "REWARDS",
        bottomText: "DAILY CHECK-IN & ORDER FLOW",
        desc: "Keep your streak active and enjoy steady daily benefits.",
        accent: "#86efac",
        overlay: "linear-gradient(125deg, rgba(15, 23, 42, 0.8), rgba(22, 101, 52, 0.58))",
        bgImage: "./images/product-64.jpg"
      }
    ]
  },
  {
    dayName: "THURSDAY",
    slides: [
      {
        badge: "THURSDAY SHOWCASE",
        headline: "CROWN SERIES",
        subTop: "UP TO",
        bigText: "30% OFF*",
        bottomText: "BRIDAL & GALA COLLECTIONS",
        desc: "Regal pieces crafted for grand moments and celebrations.",
        accent: "#5eead4",
        overlay: "linear-gradient(125deg, rgba(12, 23, 42, 0.78), rgba(15, 118, 110, 0.6))",
        bgImage: "./images/product-58.jpg"
      },
      {
        badge: "HIGHLIGHT COLLECTION",
        headline: "VELVET & GOLD",
        subTop: "PRE-WEEKEND",
        bigText: "EDITION",
        bottomText: "BOLD CONTRAST & LUXURY FEEL",
        desc: "Standout designs with rich depth and polished shine.",
        accent: "#f59e0b",
        overlay: "linear-gradient(125deg, rgba(24, 16, 6, 0.8), rgba(107, 17, 27, 0.62))",
        bgImage: "./images/product-71.jpg"
      },
      {
        badge: "SMART ORDERING",
        headline: "QUICK SNATCH",
        subTop: "SEAMLESS",
        bigText: "EXPERIENCE",
        bottomText: "INSTANT BALANCE & PROFIT VIEW",
        desc: "Track completed orders and daily profit effortlessly.",
        accent: "#93c5fd",
        overlay: "linear-gradient(125deg, rgba(12, 23, 42, 0.8), rgba(30, 58, 138, 0.58))",
        bgImage: "./images/product-82.jpg"
      }
    ]
  },
  {
    dayName: "FRIDAY",
    slides: [
      {
        badge: "FRIDAY GOLDEN EVENT",
        headline: "FRIDAY GALA",
        subTop: "UP TO",
        bigText: "55% OFF*",
        bottomText: "ALL SIGNATURE JEWELRY",
        desc: "Our biggest Friday showcase with luminous gemstone deals.",
        accent: "#fcd34d",
        overlay: "linear-gradient(125deg, rgba(28, 18, 8, 0.8), rgba(146, 64, 14, 0.65))",
        bgImage: "./images/product-75.jpg"
      },
      {
        badge: "ROYAL GALLERY",
        headline: "FINE ARTISTRY",
        subTop: "HANDPICKED",
        bigText: "200 PIECES",
        bottomText: "RINGS, NECKLACES & EARRINGS",
        desc: "Browse our full collection crafted with care.",
        accent: "#f59e0b",
        overlay: "linear-gradient(125deg, rgba(12, 23, 42, 0.78), rgba(107, 17, 27, 0.6))",
        bgImage: "./images/product-88.jpg"
      },
      {
        badge: "WEEKEND RUSH",
        headline: "GOLD PRIVILEGE",
        subTop: "SPECIAL",
        bigText: "OFFERS*",
        bottomText: "LIMITED TIME FRIDAY HIGHLIGHT",
        desc: "Don't miss today's standout styles and offers.",
        accent: "#fde047",
        overlay: "linear-gradient(125deg, rgba(20, 12, 28, 0.8), rgba(180, 138, 59, 0.6))",
        bgImage: "./images/product-96.jpg"
      }
    ]
  },
  {
    dayName: "SATURDAY",
    slides: [
      {
        badge: "SATURDAY GRAND OFFER",
        headline: "CYBER SPARKLE",
        subTop: "UP TO",
        bigText: "50% OFF*",
        bottomText: "EXCLUSIVE WEEKEND JEWELRY",
        desc: "Eye-catching brilliance and bold offers all Saturday long.",
        accent: "#facc15",
        overlay: "linear-gradient(125deg, rgba(10, 15, 29, 0.82), rgba(184, 138, 59, 0.62))",
        bgImage: "./images/product-90.jpg"
      },
      {
        badge: "SIGNATURE EDIT",
        headline: "ROYAL SUNSTONE",
        subTop: "CRAFTED FOR",
        bigText: "PERFECTION",
        bottomText: "LUMINOUS STONE & MODERN CLASS",
        desc: "Designed for people who love bold, refined elegance.",
        accent: "#38bdf8",
        overlay: "linear-gradient(125deg, rgba(15, 23, 42, 0.8), rgba(30, 58, 138, 0.6))",
        bgImage: "./images/product-105.jpg"
      },
      {
        badge: "VIP SHOWCASE",
        headline: "WEEKEND GLAM",
        subTop: "FEATURED",
        bigText: "COLLECTION",
        bottomText: "INSTANT PREVIEW & ORDER FLOW",
        desc: "Step into the weekend with radiant gemstone pieces.",
        accent: "#fda4af",
        overlay: "linear-gradient(125deg, rgba(28, 14, 24, 0.8), rgba(136, 19, 55, 0.6))",
        bgImage: "./images/product-118.jpg"
      }
    ]
  }
];

let rsHeroTimer = null;
let rsActiveDayIndex = new Date().getDay();
let rsActiveSlideIndex = 0;
let rsIsPaused = false;
let rsIsAnimating = false;

function injectDailySlideshowStyles() {
  if (document.getElementById("rs-daily-slideshow-style")) return;
  const style = document.createElement("style");
  style.id = "rs-daily-slideshow-style";
  style.textContent = `
    .rs-carousel-viewport {
      position: relative;
      width: 100%;
      max-width: 100%;
      min-height: 480px;
      overflow: hidden;
      margin: 0;
      padding: 0;
      background: #0c172a;
    }
    .rs-carousel-track {
      display: flex;
      width: 100%;
      height: 100%;
      min-height: 480px;
      transition: transform 0.75s cubic-bezier(0.22, 1, 0.36, 1);
      will-change: transform;
    }
    .rs-carousel-slide {
      position: relative;
      flex: 0 0 100%;
      width: 100%;
      min-height: 480px;
      display: flex;
      align-items: center;
      justify-content: center;
      text-align: center;
      color: #ffffff;
      background-size: cover;
      background-position: center;
      padding: 56px 24px;
      overflow: hidden;
    }
    .rs-slide-overlay {
      position: absolute;
      inset: 0;
      z-index: 1;
    }
    .rs-slide-inner {
      position: relative;
      z-index: 2;
      max-width: 1060px;
      width: 100%;
    }
    .rs-slide-badge {
      display: inline-block;
      padding: 5px 14px;
      border-radius: 999px;
      font-size: 11.5px;
      font-weight: 800;
      letter-spacing: 1.8px;
      background: rgba(255, 255, 255, 0.14);
      border: 1px solid rgba(255, 255, 255, 0.28);
      margin-bottom: 12px;
      backdrop-filter: blur(4px);
    }
    .rs-slide-headline {
      font-size: clamp(40px, 7.8vw, 88px);
      font-weight: 900;
      line-height: 0.96;
      letter-spacing: -0.02em;
      text-transform: uppercase;
      text-shadow: 0 12px 30px rgba(0, 0, 0, 0.48);
    }
    .rs-slide-offer-block {
      margin-top: 14px;
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 2px;
    }
    .rs-slide-subtop {
      font-size: clamp(13px, 1.9vw, 17px);
      font-weight: 800;
      letter-spacing: 3px;
      text-transform: uppercase;
    }
    .rs-slide-big {
      font-size: clamp(46px, 8.2vw, 90px);
      font-weight: 900;
      line-height: 1;
      text-shadow: 0 12px 32px rgba(0, 0, 0, 0.52);
    }
    .rs-slide-bottom {
      margin-top: 6px;
      font-size: clamp(12px, 1.7vw, 15.5px);
      font-weight: 800;
      letter-spacing: 2.2px;
      text-transform: uppercase;
    }
    .rs-slide-desc {
      max-width: 620px;
      margin: 14px auto 22px;
      font-size: 15px;
      color: rgba(255, 255, 255, 0.92);
    }
    .rs-slide-cta-row {
      display: flex;
      justify-content: center;
      gap: 12px;
      flex-wrap: wrap;
    }
    .rs-slide-btn-gold {
      background: #d4a349;
      color: #ffffff;
      border: none;
      padding: 12px 24px;
      border-radius: 8px;
      font-weight: 800;
      font-size: 14px;
      cursor: pointer;
    }
    .rs-slide-btn-white {
      background: #ffffff;
      color: #0f172a;
      border: none;
      padding: 12px 22px;
      border-radius: 8px;
      font-weight: 800;
      font-size: 14px;
      cursor: pointer;
    }
    .rs-carousel-dots {
      position: absolute;
      left: 0;
      right: 0;
      bottom: 18px;
      z-index: 5;
      display: flex;
      justify-content: center;
      align-items: center;
      gap: 8px;
    }
    .rs-slide-dot {
      width: 10px;
      height: 10px;
      border-radius: 999px;
      border: none;
      background: rgba(255, 255, 255, 0.45);
      cursor: pointer;
      padding: 0;
      transition: all 0.25s ease;
    }
    .rs-slide-dot.active {
      width: 26px;
      background: #ffffff;
    }
  `;
  document.head.appendChild(style);
}

function findFullHeroSection() {
  const headings = Array.from(document.querySelectorAll("h1, h2"));
  const heroHeading = headings.find((h) =>
    (h.textContent || "").toLowerCase().includes("sunstone jewelry")
  );
  if (heroHeading) {
    let el = heroHeading.parentElement;
    while (el && el !== document.body) {
      const rect = el.getBoundingClientRect();
      if (rect.width >= window.innerWidth * 0.85 && rect.height >= 260) {
        return el;
      }
      el = el.parentElement;
    }
    return heroHeading.closest("section") || heroHeading.parentElement;
  }

  const blocks = Array.from(document.querySelectorAll("section, div"));
  return blocks.find((el) => {
    const rect = el.getBoundingClientRect();
    return (
      !el.closest("header, nav") &&
      rect.width >= window.innerWidth * 0.85 &&
      rect.top >= 40 &&
      rect.top < 240 &&
      rect.height >= 260
    );
  });
}

function updateDotsOnly() {
  const dots = document.querySelectorAll("#rsCarouselDots [data-slide-idx]");
  dots.forEach((dot) => {
    const idx = Number(dot.dataset.slideIdx);
    dot.classList.toggle("active", idx === rsActiveSlideIndex);
  });
}

function buildSlideshowTrack() {
  injectDailySlideshowStyles();
  const target = findFullHeroSection();
  if (!target) return;

  const dayTheme = DAILY_SLIDESHOW_THEMES[rsActiveDayIndex % DAILY_SLIDESHOW_THEMES.length];
  const slides = dayTheme.slides;

  let viewport = document.getElementById("rsCarouselViewport");
  if (!viewport) {
    viewport = document.createElement("div");
    viewport.id = "rsCarouselViewport";
    viewport.className = "rs-carousel-viewport";
    target.innerHTML = "";
    target.style.padding = "0";
    target.style.margin = "0";
    target.style.maxWidth = "100%";
    target.style.width = "100%";
    target.appendChild(viewport);

    viewport.addEventListener("mouseenter", () => {
      rsIsPaused = true;
    });
    viewport.addEventListener("mouseleave", () => {
      rsIsPaused = false;
    });
  }

  const renderSlides = [...slides, slides[0]];

  viewport.innerHTML = `
    <div id="rsCarouselTrack" class="rs-carousel-track" style="transform: translateX(-${rsActiveSlideIndex * 100}%);">
      ${renderSlides
        .map(
          (slide) => `
            <div class="rs-carousel-slide" style="background-image: url('${slide.bgImage}');">
              <div class="rs-slide-overlay" style="background: ${slide.overlay};"></div>
              <div class="rs-slide-inner">
                <div class="rs-slide-badge">${slide.badge}</div>
                <div class="rs-slide-headline">${slide.headline}</div>
                <div class="rs-slide-offer-block">
                  <span class="rs-slide-subtop">${slide.subTop}</span>
                  <span class="rs-slide-big" style="color: ${slide.accent};">${slide.bigText}</span>
                  <span class="rs-slide-bottom">${slide.bottomText}</span>
                </div>
                <p class="rs-slide-desc">${slide.desc}</p>
                <div class="rs-slide-cta-row">
                  <button type="button" class="rs-slide-btn-gold rs-shop-trigger">Shop Collection</button>
                  <button type="button" class="rs-slide-btn-white rs-gallery-trigger">Explore Gallery &darr;</button>
                </div>
              </div>
            </div>
          `
        )
        .join("")}
    </div>
    <div id="rsCarouselDots" class="rs-carousel-dots">
      ${slides
        .map(
          (_, i) =>
            `<button type="button" class="rs-slide-dot ${i === rsActiveSlideIndex ? "active" : ""}" data-slide-idx="${i}" aria-label="Slide ${i + 1}"></button>`
        )
        .join("")}
    </div>
  `;

  viewport.querySelectorAll(".rs-shop-trigger").forEach((btn) => {
    btn.onclick = () => {
      const el = document.querySelector("[class*='showcase'], main, #products") || document.body;
      el.scrollIntoView({ behavior: "smooth" });
    };
  });

  viewport.querySelectorAll(".rs-gallery-trigger").forEach((btn) => {
    btn.onclick = () => {
      const el = document.querySelector("[class*='gallery'], [class*='showcase']") || document.body;
      el.scrollIntoView({ behavior: "smooth" });
    };
  });

  viewport.querySelectorAll("[data-slide-idx]").forEach((dot) => {
    dot.addEventListener("click", () => {
      if (rsIsAnimating) return;
      rsActiveSlideIndex = Number(dot.dataset.slideIdx);
      const track = document.getElementById("rsCarouselTrack");
      if (track) {
        track.style.transition = "transform 0.75s cubic-bezier(0.22, 1, 0.36, 1)";
        track.style.transform = `translateX(-${rsActiveSlideIndex * 100}%)`;
      }
      updateDotsOnly();
    });
  });
}

function advanceSlideHorizontal() {
  if (rsIsPaused || rsIsAnimating) return;
  const target = findFullHeroSection();
  if (!target) return;

  const todayIndex = new Date().getDay();
  if (todayIndex !== rsActiveDayIndex) {
    rsActiveDayIndex = todayIndex;
    rsActiveSlideIndex = 0;
    buildSlideshowTrack();
    return;
  }

  let track = document.getElementById("rsCarouselTrack");
  if (!track) {
    buildSlideshowTrack();
    track = document.getElementById("rsCarouselTrack");
    if (!track) return;
  }

  const totalSlides = DAILY_SLIDESHOW_THEMES[rsActiveDayIndex].slides.length;
  const nextIndex = rsActiveSlideIndex + 1;
  rsIsAnimating = true;

  track.style.transition = "transform 0.75s cubic-bezier(0.22, 1, 0.36, 1)";
  track.style.transform = `translateX(-${nextIndex * 100}%)`;

  if (nextIndex >= totalSlides) {
    rsActiveSlideIndex = 0;
    updateDotsOnly();
    setTimeout(() => {
      track.style.transition = "none";
      track.style.transform = "translateX(0%)";
      void track.offsetWidth;
      track.style.transition = "transform 0.75s cubic-bezier(0.22, 1, 0.36, 1)";
      rsIsAnimating = false;
    }, 770);
  } else {
    rsActiveSlideIndex = nextIndex;
    updateDotsOnly();
    setTimeout(() => {
      rsIsAnimating = false;
    }, 770);
  }
}

function startDailyBannerSlideshow(intervalMs = 5000) {
  rsActiveDayIndex = new Date().getDay();
  rsActiveSlideIndex = 0;
  buildSlideshowTrack();

  if (rsHeroTimer) clearInterval(rsHeroTimer);
  rsHeroTimer = setInterval(advanceSlideHorizontal, intervalMs);
}

document.addEventListener("DOMContentLoaded", () => startDailyBannerSlideshow(5000));
window.addEventListener("load", () => startDailyBannerSlideshow(5000));
setTimeout(() => startDailyBannerSlideshow(5000), 250);