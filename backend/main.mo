import Map "mo:core/Map";
import Text "mo:core/Text";
import Bool "mo:core/Bool";
import Array "mo:core/Array";
import Runtime "mo:core/Runtime";
import Time "mo:core/Time";
import Nat "mo:core/Nat";
import Int "mo:core/Int";
import Principal "mo:core/Principal";
import Iter "mo:core/Iter";
import MixinAuthorization "authorization/MixinAuthorization";
import AccessControl "authorization/access-control";

actor {
  module User {
    public type Role = { #investor; #buyer; #seller };
    public type DigitalWallet = {
      balance : Nat;
    };
    public type Profile = {
      id : Nat;
      name : Text;
      email : Text;
      passwordHash : Text;
      role : Role;
      phone_number : Text;
      pan_number : ?Text;
      pan_verified : Bool;
      digital_wallet : DigitalWallet;
      joinDate : Int;
    };
  };

  module Project {
    public type RiskLevel = { #low; #medium; #high };
    public type Type = { #solar; #wind; #biogas };
    public type ID = Nat;
    public type RETURN = Nat;

    public type Details = {
      id : ID;
      name : Text;
      type_ : Type;
      roi : RETURN;
      risk_level : RiskLevel;
      duration : Nat;
      funding_goal : Nat;
      funded_amount : Nat;
      carbon_offset : Nat;
    };
  };

  module Investment {
    public type Status = { #active; #completed; #cancelled };
    public type ID = Nat;
    public type Details = {
      id : ID;
      investor_id : Nat;
      project_id : Project.ID;
      amount : Nat;
      status : Status;
      expected_returns : Nat;
    };
  };

  module EnergyListing {
    public type EnergyType = { #solar; #wind; #biogas };
    public type ID = Nat;

    public type Details = {
      id : ID;
      seller_id : Nat;
      energy_type : EnergyType;
      quantity : Nat;
      price : Nat;
      availability : Bool;
    };
  };

  module EnergyTransaction {
    public type ID = Nat;
    public type Details = {
      id : ID;
      buyer_id : Nat;
      seller_id : Nat;
      units : Nat;
      amount : Nat;
      co2_saved : Nat;
      date : Int;
    };
  };

  module WalletTransaction {
    public type Type = { #add; #withdraw; #purchase };
    public type ID = Nat;
    public type Details = {
      id : ID;
      user_id : Nat;
      type_ : Type;
      amount : Nat;
      date : Int;
    };
  };

  module Marketplace {
    public type AddListingArgs = {
      energy_type : EnergyListing.EnergyType;
      quantity : Nat;
      price : Nat;
      availability : Bool;
    };
  };

  type AddListingArgs = Marketplace.AddListingArgs;

  // UserProfile type required by the authorization mixin
  public type UserProfile = {
    name : Text;
    email : Text;
    phone_number : Text;
    role : User.Role;
    pan_number : ?Text;
    pan_verified : Bool;
  };

  // State
  let users = Map.empty<Nat, User.Profile>();
  // Map from Principal to internal user id for ownership checks
  let principalToUserId = Map.empty<Principal, Nat>();
  var nextUserId = 1;
  let projects = Map.empty<Nat, Project.Details>();
  var nextProjectId = 1;
  let investments = Map.empty<Nat, Investment.Details>();
  var nextInvestmentId = 1;
  let energyListings = Map.empty<Nat, EnergyListing.Details>();
  var nextListingId = 1;
  let energyTransactions = Map.empty<Nat, EnergyTransaction.Details>();
  var nextTransactionId = 1;
  let walletTransactions = Map.empty<Nat, WalletTransaction.Details>();
  var nextWalletTransactionId = 1;
  let accessControlState = AccessControl.initState();
  let userProfiles = Map.empty<Principal, UserProfile>();

  // Mixins
  include MixinAuthorization(accessControlState);

  // ---- Required profile functions for the frontend ----

  public query ({ caller }) func getCallerUserProfile() : async ?UserProfile {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can get profiles");
    };
    userProfiles.get(caller);
  };

  public query ({ caller }) func getUserProfile(user : Principal) : async ?UserProfile {
    if (caller != user and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Can only view your own profile");
    };
    userProfiles.get(user);
  };

  public shared ({ caller }) func saveCallerUserProfile(profile : UserProfile) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can save profiles");
    };
    userProfiles.add(caller, profile);
  };

  // ---- User registration & login ----

  func createUserProfile(name : Text, email : Text, passwordHash : Text, role : User.Role, phone_number : Text, pan_number : ?Text) : User.Profile {
    {
      id = nextUserId;
      name;
      email;
      passwordHash;
      role;
      phone_number;
      pan_number;
      pan_verified = false;
      digital_wallet = { balance = 0 };
      joinDate = Time.now();
    };
  };

  // Registration is open to anyone (guests can register)
  public shared ({ caller }) func register(name : Text, email : Text, passwordHash : Text, role : User.Role, phone_number : Text, pan_number : ?Text) : async ?User.Profile {
    if (users.values().any(func(u) { u.email == email })) {
      return null;
    };
    let userProfile = createUserProfile(name, email, passwordHash, role, phone_number, pan_number);
    users.add(nextUserId, userProfile);
    // Associate the caller principal with this user id
    principalToUserId.add(caller, nextUserId);
    // Store the UserProfile for the mixin
    let callerProfile : UserProfile = {
      name = name;
      email = email;
      phone_number = phone_number;
      role = role;
      pan_number = pan_number;
      pan_verified = false;
    };
    userProfiles.add(caller, callerProfile);
    nextUserId += 1;
    ?userProfile;
  };

  // Login is open to anyone
  public query ({ caller }) func login(email : Text, passwordHash : Text) : async ?User.Profile {
    users.values().find(
      func(u) { u.email == email and u.passwordHash == passwordHash }
    );
  };

  // Only the owner of the wallet or an admin can fund it
  public shared ({ caller }) func fundWallet(userId : Nat, amount : Nat) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only authenticated users can fund wallets");
    };
    // Ownership check: caller must own this userId or be admin
    let callerUserId = principalToUserId.get(caller);
    let isOwner = switch (callerUserId) {
      case (?id) { id == userId };
      case (null) { false };
    };
    if (not isOwner and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Can only fund your own wallet");
    };
    switch (users.get(userId)) {
      case (null) { Runtime.trap("User not found") };
      case (?user) {
        let updatedWallet = { balance = user.digital_wallet.balance + amount };
        let updatedUser = { user with digital_wallet = updatedWallet };
        users.add(userId, updatedUser);
        // Record wallet transaction
        let tx : WalletTransaction.Details = {
          id = nextWalletTransactionId;
          user_id = userId;
          type_ = #add;
          amount = amount;
          date = Time.now();
        };
        walletTransactions.add(nextWalletTransactionId, tx);
        nextWalletTransactionId += 1;
      };
    };
  };

  // Withdraw funds - only the owner or admin
  public shared ({ caller }) func withdrawFunds(userId : Nat, amount : Nat) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only authenticated users can withdraw funds");
    };
    let callerUserId = principalToUserId.get(caller);
    let isOwner = switch (callerUserId) {
      case (?id) { id == userId };
      case (null) { false };
    };
    if (not isOwner and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Can only withdraw from your own wallet");
    };
    switch (users.get(userId)) {
      case (null) { Runtime.trap("User not found") };
      case (?user) {
        if (user.digital_wallet.balance < amount) {
          Runtime.trap("Insufficient balance");
        };
        let updatedWallet = { balance = user.digital_wallet.balance - amount };
        let updatedUser = { user with digital_wallet = updatedWallet };
        users.add(userId, updatedUser);
        let tx : WalletTransaction.Details = {
          id = nextWalletTransactionId;
          user_id = userId;
          type_ = #withdraw;
          amount = amount;
          date = Time.now();
        };
        walletTransactions.add(nextWalletTransactionId, tx);
        nextWalletTransactionId += 1;
      };
    };
  };

  // ---- Energy Marketplace ----

  // Public: anyone can view listings
  public query ({ caller }) func getListings() : async [EnergyListing.Details] {
    energyListings.values().toArray();
  };

  // Only authenticated users (sellers) can add listings; ownership enforced
  public shared ({ caller }) func addListing(sellerId : Nat, listing : AddListingArgs) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only authenticated users can add listings");
    };
    // Ownership check: caller must be the seller
    let callerUserId = principalToUserId.get(caller);
    let isOwner = switch (callerUserId) {
      case (?id) { id == sellerId };
      case (null) { false };
    };
    if (not isOwner and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Can only add listings for yourself");
    };
    switch (users.get(sellerId)) {
      case (null) { Runtime.trap("Seller not found") };
      case (?_) {
        let newListing = {
          id = nextListingId;
          seller_id = sellerId;
          energy_type = listing.energy_type;
          quantity = listing.quantity;
          price = listing.price;
          availability = listing.availability;
        };
        energyListings.add(nextListingId, newListing);
        nextListingId += 1;
      };
    };
  };

  // Admin-only: get all users (contains sensitive data including password hashes)
  public query ({ caller }) func getAllUsers() : async [User.Profile] {
    if (not (AccessControl.isAdmin(accessControlState, caller))) {
      Runtime.trap("Unauthorized: Only admins can list all users");
    };
    users.values().toArray();
  };

  // Self or admin can view a user profile
  public query ({ caller }) func getUser(userId : Nat) : async ?User.Profile {
    let callerUserId = principalToUserId.get(caller);
    let isOwner = switch (callerUserId) {
      case (?id) { id == userId };
      case (null) { false };
    };
    if (not isOwner and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Can only view your own user record");
    };
    users.get(userId);
  };

  // Admin-only: lookup by email (sensitive)
  public query ({ caller }) func getUserByEmail(email : Text) : async ?User.Profile {
    if (not (AccessControl.isAdmin(accessControlState, caller))) {
      Runtime.trap("Unauthorized: Only admins can look up users by email");
    };
    users.values().find(
      func(u) { u.email == email }
    );
  };

  // Admin-only: lookup by name (sensitive)
  public query ({ caller }) func getUserByName(name : Text) : async ?User.Profile {
    if (not (AccessControl.isAdmin(accessControlState, caller))) {
      Runtime.trap("Unauthorized: Only admins can look up users by name");
    };
    users.values().find(
      func(u) { u.name == name }
    );
  };

  // Self or admin can check PAN verification status
  public query ({ caller }) func isPanVerified(userId : Nat) : async Bool {
    let callerUserId = principalToUserId.get(caller);
    let isOwner = switch (callerUserId) {
      case (?id) { id == userId };
      case (null) { false };
    };
    if (not isOwner and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Can only check your own PAN verification status");
    };
    users.get(userId).map(func(u) { u.pan_verified }).get(false);
  };

  // Admin-only: verify PAN
  public shared ({ caller }) func verifyPan(userId : Nat) : async () {
    if (not (AccessControl.isAdmin(accessControlState, caller))) {
      Runtime.trap("Unauthorized: Only admins can verify PAN numbers");
    };
    switch (users.get(userId)) {
      case (null) { Runtime.trap("User not found") };
      case (?user) {
        if (user.pan_verified) {
          Runtime.trap("User already has a verified PAN number");
        };
        let updatedUser = { user with pan_verified = true };
        users.add(userId, updatedUser);
      };
    };
  };

  // Public: filter listings by seller
  public query ({ caller }) func getListingsBySeller(sellerId : Nat) : async [EnergyListing.Details] {
    energyListings.values().filter(
      func(l) { l.seller_id == sellerId }
    ).toArray();
  };

  // Public: filter listings by energy type
  public query ({ caller }) func getListingsByEnergyType(energyType : EnergyListing.EnergyType) : async [EnergyListing.Details] {
    energyListings.values().filter(
      func(l) { l.energy_type == energyType }
    ).toArray();
  };

  // Public: filter listings by price range
  public query ({ caller }) func getListingsByPriceRange(minPrice : Nat, maxPrice : Nat) : async [EnergyListing.Details] {
    energyListings.values().filter(
      func(l) { l.price >= minPrice and l.price <= maxPrice }
    ).toArray();
  };

  // Only authenticated users can buy energy; ownership enforced (caller must be the buyer)
  public shared ({ caller }) func buyEnergy(buyerId : Nat, listingId : Nat, quantity : Nat) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only authenticated users can buy energy");
    };
    // Ownership check: caller must be the buyer
    let callerUserId = principalToUserId.get(caller);
    let isOwner = switch (callerUserId) {
      case (?id) { id == buyerId };
      case (null) { false };
    };
    if (not isOwner and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Can only buy energy for yourself");
    };

    let maybeBuyer = users.get(buyerId);
    let maybeListing = energyListings.get(listingId);

    switch (maybeBuyer, maybeListing) {
      case (null, _) { Runtime.trap("Buyer not found") };
      case (_, null) { Runtime.trap("Listing not found") };
      case (?buyer, ?listing) {
        if (listing.quantity < quantity) {
          Runtime.trap("Insufficient quantity available");
        };

        let totalPrice = listing.price * quantity;
        if (buyer.digital_wallet.balance < totalPrice) {
          Runtime.trap("Insufficient balance");
        };

        let newBalance = buyer.digital_wallet.balance - totalPrice;
        let newQuantity = listing.quantity - quantity;
        let updatedBuyer = { buyer with digital_wallet = { balance = newBalance } };
        users.add(buyerId, updatedBuyer);

        let updatedListing = { listing with quantity = newQuantity };
        energyListings.add(listingId, updatedListing);

        let co2Saved = quantity * 10;

        let transaction : EnergyTransaction.Details = {
          id = nextTransactionId;
          buyer_id = buyerId;
          seller_id = listing.seller_id;
          units = quantity;
          amount = totalPrice;
          co2_saved = co2Saved;
          date = Time.now();
        };
        energyTransactions.add(nextTransactionId, transaction);
        nextTransactionId += 1;

        // Record wallet transaction for the purchase
        let walletTx : WalletTransaction.Details = {
          id = nextWalletTransactionId;
          user_id = buyerId;
          type_ = #purchase;
          amount = totalPrice;
          date = Time.now();
        };
        walletTransactions.add(nextWalletTransactionId, walletTx);
        nextWalletTransactionId += 1;
      };
    };
  };

  // Get energy transactions for a buyer - self or admin only
  public query ({ caller }) func getBuyerTransactions(buyerId : Nat) : async [EnergyTransaction.Details] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only authenticated users can view transactions");
    };
    let callerUserId = principalToUserId.get(caller);
    let isOwner = switch (callerUserId) {
      case (?id) { id == buyerId };
      case (null) { false };
    };
    if (not isOwner and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Can only view your own transactions");
    };
    energyTransactions.values().filter(
      func(t) { t.buyer_id == buyerId }
    ).toArray();
  };

  // Get wallet transactions for a user - self or admin only
  public query ({ caller }) func getWalletTransactions(userId : Nat) : async [WalletTransaction.Details] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only authenticated users can view wallet transactions");
    };
    let callerUserId = principalToUserId.get(caller);
    let isOwner = switch (callerUserId) {
      case (?id) { id == userId };
      case (null) { false };
    };
    if (not isOwner and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Can only view your own wallet transactions");
    };
    walletTransactions.values().filter(
      func(t) { t.user_id == userId }
    ).toArray();
  };

  // ---- Projects ----

  // Public: anyone can view projects
  public query ({ caller }) func getProjects() : async [Project.Details] {
    projects.values().toArray();
  };

  // Admin-only: add a project
  public shared ({ caller }) func addProject(name : Text, type_ : Project.Type, roi : Nat, risk_level : Project.RiskLevel, duration : Nat, funding_goal : Nat, carbon_offset : Nat) : async Project.Details {
    if (not (AccessControl.isAdmin(accessControlState, caller))) {
      Runtime.trap("Unauthorized: Only admins can add projects");
    };
    let project : Project.Details = {
      id = nextProjectId;
      name;
      type_;
      roi;
      risk_level;
      duration;
      funding_goal;
      funded_amount = 0;
      carbon_offset;
    };
    projects.add(nextProjectId, project);
    nextProjectId += 1;
    project;
  };

  // ---- Investments ----

  // Authenticated users can invest; ownership enforced
  public shared ({ caller }) func invest(investorId : Nat, projectId : Nat, amount : Nat) : async Investment.Details {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only authenticated users can invest");
    };
    let callerUserId = principalToUserId.get(caller);
    let isOwner = switch (callerUserId) {
      case (?id) { id == investorId };
      case (null) { false };
    };
    if (not isOwner and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Can only invest on your own behalf");
    };

    let maybeInvestor = users.get(investorId);
    let maybeProject = projects.get(projectId);

    switch (maybeInvestor, maybeProject) {
      case (null, _) { Runtime.trap("Investor not found") };
      case (_, null) { Runtime.trap("Project not found") };
      case (?investor, ?project) {
        if (investor.digital_wallet.balance < amount) {
          Runtime.trap("Insufficient balance");
        };
        let newBalance = investor.digital_wallet.balance - amount;
        let updatedInvestor = { investor with digital_wallet = { balance = newBalance } };
        users.add(investorId, updatedInvestor);

        let updatedProject = { project with funded_amount = project.funded_amount + amount };
        projects.add(projectId, updatedProject);

        let expectedReturns = amount + (amount * project.roi / 100);
        let investment : Investment.Details = {
          id = nextInvestmentId;
          investor_id = investorId;
          project_id = projectId;
          amount;
          status = #active;
          expected_returns = expectedReturns;
        };
        investments.add(nextInvestmentId, investment);
        nextInvestmentId += 1;

        // Record wallet transaction
        let walletTx : WalletTransaction.Details = {
          id = nextWalletTransactionId;
          user_id = investorId;
          type_ = #purchase;
          amount = amount;
          date = Time.now();
        };
        walletTransactions.add(nextWalletTransactionId, walletTx);
        nextWalletTransactionId += 1;

        investment;
      };
    };
  };

  // Get investments for an investor - self or admin only
  public query ({ caller }) func getInvestorInvestments(investorId : Nat) : async [Investment.Details] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only authenticated users can view investments");
    };
    let callerUserId = principalToUserId.get(caller);
    let isOwner = switch (callerUserId) {
      case (?id) { id == investorId };
      case (null) { false };
    };
    if (not isOwner and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Can only view your own investments");
    };
    investments.values().filter(
      func(i) { i.investor_id == investorId }
    ).toArray();
  };

  // Update user profile (name, phone) - self or admin only
  public shared ({ caller }) func updateUserProfile(userId : Nat, name : Text, phone_number : Text) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only authenticated users can update profiles");
    };
    let callerUserId = principalToUserId.get(caller);
    let isOwner = switch (callerUserId) {
      case (?id) { id == userId };
      case (null) { false };
    };
    if (not isOwner and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Can only update your own profile");
    };
    switch (users.get(userId)) {
      case (null) { Runtime.trap("User not found") };
      case (?user) {
        let updatedUser = { user with name = name; phone_number = phone_number };
        users.add(userId, updatedUser);
        // Also update the UserProfile in the mixin store if caller is owner
        switch (userProfiles.get(caller)) {
          case (?profile) {
            let updatedProfile = { profile with name = name; phone_number = phone_number };
            userProfiles.add(caller, updatedProfile);
          };
          case (null) {};
        };
      };
    };
  };
};
