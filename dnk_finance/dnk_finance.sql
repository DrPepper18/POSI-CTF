CREATE DATABASE IF NOT EXISTS `dnk_finance`;

USE `dnk_finance`;

CREATE TABLE IF NOT EXISTS `user` (
    `userID` INT AUTO_INCREMENT PRIMARY KEY,
    `login` VARCHAR(50) UNIQUE NOT NULL,
    `password` VARCHAR(255) NOT NULL,
    `moneyAmount` INT NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS `session` (
    `sessionUUID` CHAR(36) PRIMARY KEY,
    `userID` INT UNIQUE NOT NULL,
    FOREIGN KEY (`userID`) REFERENCES `user`(`userID`) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS `transaction` (
    `transactionID` INT AUTO_INCREMENT PRIMARY KEY,
    `transactionUUID` CHAR(36) UNIQUE NOT NULL,
    `userID` INT NOT NULL,
    `moneyAmount` INT NOT NULL,
    `comment` TEXT,
    FOREIGN KEY (`userID`) REFERENCES `user`(`userID`) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS `trust` (
    `trustorUserID` INT NOT NULL,
    `trusteeUserID` INT NOT NULL,
    PRIMARY KEY (`trustorUserID`, `trusteeUserID`),
    FOREIGN KEY (`trustorUserID`) REFERENCES `user`(`userID`) ON DELETE CASCADE,
    FOREIGN KEY (`trusteeUserID`) REFERENCES `user`(`userID`) ON DELETE CASCADE
);
