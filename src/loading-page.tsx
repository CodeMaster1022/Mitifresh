import React from 'react';
import queryString from 'query-string';
// import { useSearchParams } from 'react-router-dom';

// interface User {
// 	id: string;
// 	first_name: string;
// 	last_name: string;
// 	email: string;
// 	garden_size: string;
// 	referrals: number;
// }

const LandingPage = () => {
	const queryParams = queryString.parse(window.location.search);
	const refIdParam = queryParams.refId;

	const [mobileMenuOpen, setMobileMenuOpen] = React.useState(false);
	const [showModal, setShowModal] = React.useState(false);
	const [modalType, setModalType] = React.useState<'success' | 'error' | 'already_registered'>('success');
	const [modalMessage, setModalMessage] = React.useState('');
	const [refId, setRefId] = React.useState<string>('');
	const [isLoading, setIsLoading] = React.useState(false);
	const [showDebugConsole, setShowDebugConsole] = React.useState(false);
	const [debugLogs, setDebugLogs] = React.useState<Array<{timestamp: string, type: 'log' | 'error' | 'info', message: string, data?: any}>>([]);

	React.useEffect(() => {
		document.documentElement.style.scrollBehavior = 'smooth';
		return () => {
			document.documentElement.style.scrollBehavior = 'auto';
		};
	}, []);

	React.useEffect(() => {
		if (refIdParam) {
			setRefId(refIdParam as string);
		}
	}, [refIdParam]);

	// Debug logging function
	const addDebugLog = (type: 'log' | 'error' | 'info', message: string, data?: any) => {
		const timestamp = new Date().toLocaleTimeString();
		setDebugLogs(prev => [...prev, { timestamp, type, message, data }]);
		console.log(`[${timestamp}] ${type.toUpperCase()}: ${message}`, data || '');
	};

	const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
		event.preventDefault();

		const formData = {
			firstName: event.currentTarget.firstName.value,
			lastName: event.currentTarget.lastName.value,
			email: event.currentTarget.email.value,
			gardenSize: event.currentTarget.gardenSize.value,
		};

		addDebugLog('info', 'Form submission started', formData);

		// Start loading
		setIsLoading(true);

		try {
			const response = await fetch(`${process.env.REACT_APP_API_URL}`, {
				method: 'POST',
				headers: {
					'Content-Type': 'application/json',
				},
				body: JSON.stringify(formData),
			});

			const data = await response.json();
			addDebugLog('info', 'API Response received', { status: response.status, data });

			if (response.ok) {
				// Check if user already exists using the new backend response format
				if (data.user && data.user.id) {
					if (data.isExistingUser) {
						// User already registered
						setModalType('already_registered');
						setModalMessage('You\'re already on our waitlist! Check your email for your referral details.');
					} else {
						// New user successfully registered
						setModalType('success');
						setModalMessage('Thank you for joining our waitlist! We\'ve sent your referral code and registration details to your email.');
						
						// Handle referral if refId exists
						if (refId !== null && refId !== '') {
							addDebugLog('info', 'Processing referral', { refId });
							try {
								await fetch(`${process.env.REACT_APP_API_URL_REFERRAL}`, {
									method: 'POST',
									headers: {
										'Content-Type': 'application/json',
									},
									body: JSON.stringify({
										refId: refId,
									}),
								});
							} catch (refError) {
								addDebugLog('error', 'Referral processing failed', refError);
								// Don't fail the whole process for referral errors
							}
						}

						// Clear form only for new registrations
						if (event.currentTarget) {
							event.currentTarget.reset();
						}
					}
				} else {
					// Unexpected response format
					setModalType('error');
					setModalMessage('Something went wrong. Please try again.');
				}
				
				setShowModal(true);
			} else {
				// Handle different error types
				if (response.status === 400) {
					setModalType('error');
					setModalMessage(data.error || 'Please check your information and try again.');
				} else if (response.status === 500) {
					setModalType('error');
					setModalMessage('Server error. Please try again later.');
				} else {
					setModalType('error');
					setModalMessage('Something went wrong. Please try again.');
				}
				setShowModal(true);
			}
		} catch (error) {
			addDebugLog('error', 'Form submission failed', error);
			setModalType('error');
			setModalMessage('Network error. Please check your connection and try again.');
			setShowModal(true);
		} finally {
			// Stop loading
			setIsLoading(false);
		}
	};

	return (
		<div className="min-h-screen bg-gradient-to-b from-white to-green-50">
			{/* Nav */}
			<nav className="fixed w-full bg-white/80 backdrop-blur-sm z-50">
				<div className="container mx-auto px-4 py-4 flex justify-between items-center">
					<div
						className="text-3xl md:text-4xl font-bold text-green-600 whitespace-nowrap"
						style={{ fontFamily: 'Comic Sans MS, Comic Sans, cursive' }}
					>
						MitiFresh🥭
					</div>

					{/* Mobile menu button */}
					<button
						onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
						className="md:hidden p-2 rounded-md text-gray-600 hover:text-green-600 hover:bg-gray-100"
					>
						<img
							src={mobileMenuOpen ? "/icons/close.svg" : "/icons/menu.svg"}
							alt={mobileMenuOpen ? "Close menu" : "Open menu"}
							className="h-6 w-6 brightness-0 saturate-100 hue-rotate-180"
						/>
					</button>

					{/* Desktop menu */}
					<div className="hidden md:flex gap-8">
						<a
							href="#how-it-works"
							className="text-gray-600 hover:text-green-600 transition-colors"
						>
							How it Works
						</a>
						<a
							href="#benefits"
							className="text-gray-600 hover:text-green-600 transition-colors"
						>
							Benefits
						</a>
						<a
							href="#waitlist"
							className="text-gray-600 hover:text-green-600 transition-colors"
						>
							Join Waitlist
						</a>
					</div>
					<button className="hidden md:block bg-black text-white px-6 py-2 rounded-full hover:bg-gray-800">Get Started</button>
				</div>

				{/* Mobile menu */}
				<div className={`md:hidden ${mobileMenuOpen ? 'block' : 'hidden'} bg-white border-t`}>
					<div className="px-4 py-2 space-y-3">
						<a
							href="#how-it-works"
							className="block text-gray-600 hover:text-green-600 transition-colors py-2"
						>
							How it Works
						</a>
						<a
							href="#benefits"
							className="block text-gray-600 hover:text-green-600 transition-colors py-2"
						>
							Benefits
						</a>
						<a
							href="#waitlist"
							className="block text-gray-600 hover:text-green-600 transition-colors py-2"
						>
							Join Waitlist
						</a>
						<button className="w-full bg-black text-white px-6 py-2 rounded-full hover:bg-gray-800 mb-2">Get Started</button>
					</div>
				</div>
			</nav>

			{/* Hero Section */}
			<header className="pt-32 pb-20 relative overflow-hidden">
				<div className="absolute inset-0 opacity-15">
					<img
						src="/garden-hero.jpg"
						alt="Beautiful Garden"
						className="w-full h-full object-cover"
					/>
				</div>
				<div className="container mx-auto px-4 relative z-10">
					<div className="max-w-3xl mx-auto text-center">
						<div className="inline-block mb-6 px-4 py-1 bg-green-100 rounded-full text-green-700 font-medium text-sm">
							🌱 Transforming Backyards into Micro-Orchards
						</div>
						<h1 className="text-4xl md:text-5xl lg:text-6xl font-bold text-gray-900 mb-6 leading-tight">
							Turn Your Garden Into a<span className="text-green-600"> Profitable Ecosystem</span>
						</h1>
						<p className="text-lg md:text-xl text-gray-600 mb-10 leading-relaxed">
							Connects home gardeners with their neighbors, enabling them to sell their fresh, homegrown produce locally.
						</p>
						{/* <p className="text-xl text-gray-600 mb-10 leading-relaxed">
              Connect your fruit-bearing trees to local markets. We handle the maintenance, 
              harvesting, and distribution. You enjoy passive income.
            </p> */}
						<div className="flex gap-4 justify-center mb-16">
							<a
								href="#waitlist"
								className="bg-green-600 text-white px-8 py-3 rounded-full font-medium hover:bg-green-700 shadow-lg shadow-green-200"
							>
								Start Earning
							</a>
							<a
								href="https://apps.apple.com/us/app/mitifresh/id6742926258"
								target="_blank"
								rel="noopener noreferrer"
								className="bg-black text-white px-8 py-3 rounded-full font-medium hover:bg-gray-800 shadow-lg flex items-center gap-2"
							>
														<img src="/icons/apple.svg" alt="Apple" className="w-5 h-5 brightness-0 invert" />
								Download iOS App
							</a>
						</div>
						{/* <div className="mt-12 text-sm text-gray-500 flex items-center justify-center gap-8">
              <div>🏆 Featured in TechCrunch</div>
              <div>⭐️ 4.9/5 User Rating</div>
              <div>🌳 10k+ Trees Registered</div>
            </div> */}
					</div>
				</div>
			</header>

			{/* Demo Video Section */}
			<section className="py-16 bg-white">
				<div className="container mx-auto px-4">
					<div className="max-w-4xl mx-auto">
						<h2 className="text-3xl md:text-4xl font-bold text-center text-gray-900 mb-8">See MitiFresh in Action</h2>
						<div className="aspect-w-16 aspect-h-9 rounded-2xl overflow-hidden shadow-2xl">
							<video
								className="w-full h-full object-cover"
								controls
								poster="https://xtclgfcwyrrslofmfmrg.supabase.co/storage/v1/object/public/demo/thumbnail.jpg"
								preload="metadata"
								playsInline
							>
								<source src="https://xtclgfcwyrrslofmfmrg.supabase.co/storage/v1/object/public/demo/demo.mp4" type="video/mp4" />
								Your browser does not support the video tag.
							</video>
						</div>
						<p className="text-center text-gray-600 mt-6">
							Watch how MitiFresh transforms backyard gardens into thriving micro-orchards
						</p>
					</div>
				</div>
			</section>

			{/* Features Section */}
			<section
				id="how-it-works"
				className="py-20 scroll-mt-20 bg-gradient-to-b from-green-50 to-green-100"
			>
				<div className="container mx-auto px-4">
					<div className="text-center mb-16">
						<h2 className="text-3xl font-bold mb-4">How MitiFresh Works</h2>
						<p className="text-gray-600 max-w-2xl mx-auto">
							Three simple steps to transform your garden into a sustainable revenue stream
						</p>
					</div>
					<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 md:gap-12">
						<FeatureCard
							emoji="🌳"
							title="Register Your Trees"
							description="Quick scan of your garden to assess yield potential and market value"
							number={1}
						/>
						<FeatureCard
							emoji="👩‍🌾"
							title="Locate your neighbors"
							description="Connect with your local neighbors who are also fruitarians"
							number={2}
						/>
						<FeatureCard
							emoji="💰"
							title="Earn Passively"
							description="Sell your fresh produce to earn passive income"
							number={3}
						/>
						{/* <FeatureCard
              emoji="👩‍🌾"
              title="We Handle Care"
              description="Expert maintenance team ensures optimal growth and harvest timing"
              number="02"
            /> */}
						{/* <FeatureCard
              emoji="💰"
              title="Earn Passively"
              description="We distribute to local markets and handle all logistics"
              number="03"
            /> */}
					</div>
				</div>
			</section>

			{/* Image Divider Section */}
			<section className="relative py-20 bg-black text-white overflow-hidden">
				<div className="absolute inset-0 opacity-20">
					<img
						src="/fruit-pattern.jpg"
						alt="Fruit Pattern"
						className="w-full h-full object-cover"
					/>
				</div>
				<div className="container mx-auto px-4 relative z-10">
					<div className="text-center mb-12">
						<h2 className="text-4xl font-bold mb-4">Join Our Community</h2>
						<p className="text-xl text-gray-300">Connect with your neighbors and earn together</p>
					</div>
					<div className="grid grid-cols-2 md:grid-cols-4 gap-6 md:gap-8">
						<StatCard
							number=""
							label=""
						/>
						<StatCard
							number=""
							label=""
						/>
						<StatCard
							number=""
							label=""
						/>
						<StatCard
							number=""
							label=""
						/>
					</div>
				</div>
			</section>

			{/* Benefits Grid */}
			<section
				id="benefits"
				className="py-20 scroll-mt-20 bg-gradient-to-b from-green-50 to-green-100"
			>
				<div className="container mx-auto px-4">
					<div className="text-center mb-16">
						<h2 className="text-3xl font-bold mb-4">Why Choose MitiFresh</h2>
						<p className="text-gray-600 max-w-2xl mx-auto">Join thousands of garden owners already earning passive income</p>
					</div>
					<div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8">
						<BenefitCard
							title="Passive Income"
							description="Earn monthly revenue from your existing fruit trees with zero effort"
						/>
						{/* <BenefitCard
              title="Expert Care"
              description="Professional gardeners maintain your trees for optimal yield"
            /> */}
						{/* <BenefitCard
              title="Smart Technology"
              description="Track growth, earnings, and impact through our mobile app"
            /> */}
						<BenefitCard
							title="Local Impact"
							description="Support your community with fresh, locally-grown produce"
						/>
						<BenefitCard
							title="Zero Risk"
							description="No upfront costs - we only earn when you earn"
						/>
						{/* <BenefitCard
              title="Full Support"
              description="Dedicated account manager for all your needs"
            /> */}
					</div>
				</div>
			</section>

			{/* Waitlist Section */}
			<section
				id="waitlist"
				className="py-20 bg-green-600 text-white relative overflow-hidden scroll-mt-20"
			>
				<div className="absolute inset-0 opacity-20">
					<img
						src="/fruit-pattern-light.jpg"
						alt="Fruit Pattern"
						className="w-full h-full object-cover"
					/>
				</div>
				<div className="container mx-auto px-4 relative z-10">
					<div className="max-w-3xl mx-auto">
						<div className="text-center">
							<div className="inline-block mb-6 px-4 py-1 bg-green-500 rounded-full text-white text-sm">🚀 Early Access</div>
							<h2 className="text-4xl font-bold mb-6">Join the Waitlist</h2>
							<p className="text-xl mb-12 text-green-100">
								Be among the first to transform your garden into a profitable ecosystem. Early adopters get lifetime premium
								benefits.
							</p>
						</div>

						<div className="bg-white/60 backdrop-blur-md rounded-2xl p-8 shadow-xl">
							<form
								onSubmit={handleSubmit}
								className="space-y-6"
							>
								<div className="grid grid-cols-1 md:grid-cols-2 gap-6">
									<div>
										<label className="block text-gray-700 text-sm font-medium mb-2">First Name</label>
										<input
											type="text"
											name="firstName"
											className="w-full px-4 py-2 rounded-lg border border-gray-200 focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent text-black"
											placeholder="John"
										/>
									</div>
									<div>
										<label className="block text-gray-700 text-sm font-medium mb-2">Last Name</label>
										<input
											type="text"
											name="lastName"
											className="w-full px-4 py-2 rounded-lg border border-gray-200 focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent text-black"
											placeholder="Doe"
										/>
									</div>
								</div>

								<div>
									<label className="block text-gray-700 text-sm font-medium mb-2">
										Email Address <span className="text-red-500">*</span>
									</label>
									<input
										type="email"
										name="email"
										required
										className="w-full px-4 py-2 rounded-lg border border-gray-200 focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent text-black"
										placeholder="email@address.com"
									/>
								</div>

								<div>
									<label className="block text-gray-700 text-sm font-medium mb-2">Tell us about your garden</label>
									<select
										name="gardenSize"
										className="w-full px-4 py-2 rounded-lg border border-gray-200 focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent text-black"
									>
										<option value="">Select number of fruit trees</option>
										<option value="0">I am interested in buying</option>
										<option value="1-2">1-2 trees</option>
										<option value="3-5">3-5 trees</option>
										<option value="6-10">6-10 trees</option>
										<option value="10+">More than 10 trees</option>
									</select>
								</div>

								<div className="flex items-start">
									<input
										type="checkbox"
										className="mt-1 h-4 w-4 rounded border-gray-300 text-green-600 focus:ring-green-500"
									/>
									<label className="ml-2 block text-sm text-gray-600">
										I agree to receive updates about MitiFresh. You can unsubscribe at any time.
									</label>
								</div>

								<button
									type="submit"
									disabled={isLoading}
									className={`w-full px-8 py-3 rounded-lg font-medium transition-colors flex items-center justify-center ${
										isLoading
											? 'bg-gray-400 cursor-not-allowed'
											: 'bg-black text-white hover:bg-gray-900'
									}`}
								>
									{isLoading ? (
										<>
													<img
														src="/icons/spinner.svg"
														alt="Loading"
														className="animate-spin -ml-1 mr-3 h-5 w-5 brightness-0 invert"
													/>
											Joining...
										</>
									) : (
										'Join the Waitlist'
									)}
								</button>
							</form>


							<div className="mt-6 text-center text-sm text-gray-500 flex items-center justify-center gap-4">
								<div className="flex items-center">🔒 SSL Secured</div>
								<div className="flex items-center">⚡️ 392 people joined</div>
							</div>
						</div>

						<div className="mt-8 text-center text-sm text-green-100">
							Limited spots available. Early adopters get lifetime premium benefits.
						</div>
					</div>
				</div>
			</section>

			{/* Footer */}
			<footer className="bg-white py-12">
				<div className="container mx-auto px-4">
					<div className="flex flex-col sm:flex-row gap-8 sm:gap-16 md:gap-8">
						<div className="w-full sm:w-1/3 md:w-1/4">
							<div
								className="text-3xl sm:text-4xl font-bold text-green-600 mb-6 whitespace-nowrap"
								style={{ fontFamily: 'Comic Sans MS, Comic Sans, cursive' }}
							>
								MitiFresh&#x200B;🥭
							</div>
							<p className="text-gray-600 text-sm">Transforming gardens into sustainable revenue streams.</p>

							<div className="flex flex-col sm:flex-row gap-2 mt-4">
								<a
									href="https://apps.apple.com/us/app/mitifresh/id6742926258"
									target="_blank"
									rel="noopener noreferrer"
									className="inline-flex items-center justify-center gap-2 bg-black text-white px-3 py-2 rounded-xl font-medium hover:bg-gray-800 transition-colors shadow-lg"
								>
															<img src="/icons/apple.svg" alt="Apple" className="w-6 h-6 brightness-0 invert" />
									Download iOS
								</a>
								<a
									href="#waitlist"
									className="inline-flex items-center justify-center gap-2 bg-[#3DDC84] text-gray-900 px-3 py-2 rounded-xl font-medium hover:bg-[#30c276] transition-colors shadow-lg"
								>
									<img src="/icons/android.svg" alt="Android" className="w-6 h-6" />
									Get Android
								</a>
							</div>
						</div>
						<div className="flex flex-col sm:flex-row gap-8 sm:gap-16 flex-grow justify-between">
							<div>
								<h3 className="font-bold text-gray-900 mb-4">Product</h3>
								<ul className="space-y-2 text-sm">
									<li>
										<a
											href="#how-it-works"
											className="text-gray-600 hover:text-green-600"
										>
											How it Works
										</a>
									</li>
									<li>
										<a
											href="#benefits"
											className="text-gray-600 hover:text-green-600"
										>
											Benefits
										</a>
									</li>
								</ul>
							</div>
							<div>
								<h3 className="font-bold text-gray-900 mb-4">Company</h3>
								<ul className="space-y-2 text-sm">
									<li>
										<a
											href="/about"
											className="text-gray-600 hover:text-green-600"
										>
											About
										</a>
									</li>
									<li>
										<a
											href="/careers"
											className="text-gray-600 hover:text-green-600"
										>
											Careers
										</a>
									</li>
								</ul>
							</div>
							<div>
								<h3 className="font-bold text-gray-900 mb-4">Legal</h3>
								<ul className="space-y-2 text-sm">
									<li>
										<a
											href="/privacy"
											className="text-gray-600 hover:text-green-600"
										>
											Privacy
										</a>
									</li>
									<li>
										<a
											href="/terms"
											className="text-gray-600 hover:text-green-600"
										>
											Terms
										</a>
									</li>
								</ul>
							</div>
							<div>
								<h3 className="font-bold text-gray-900 mb-4">Get in touch</h3>
								<ul className="space-y-2 text-sm">
									<li>
										<a
											href="/privacy"
											className="text-gray-600 hover:text-green-600 flex items-center gap-2"
										>
											<img src="/icons/phone.svg" alt="Phone" className="w-4 h-4 md:w-4 md:h-4 mt-0.5 flex-shrink-0 group-hover:scale-110 transition-transform brightness-0 saturate-100 hue-rotate-180" />
												+1 (909) 440-6621
										</a>
									</li>
								</ul>
								<div className="pt-3">
									<div className="flex gap-2 md:gap-3 flex-wrap">
											<a
												href="https://www.linkedin.com/company/mitifreshllc/"
												target="_blank"
												rel="noopener noreferrer"
												className="w-11 h-11 md:w-8 md:h-8 bg-[#0077B5] rounded-full flex items-center justify-center text-white hover:bg-[#006399] transition-all shadow-md hover:shadow-xl hover:scale-110 active:scale-95"
												aria-label="Follow us on LinkedIn"
											>
														<img src="/icons/linkedin.svg" alt="LinkedIn" className="w-5 h-5 md:w-4 md:h-4 brightness-0 invert" />
											</a>
											<a
												href="https://www.instagram.com/miti.fresh?igsh=NTc4MTIwNjQ2YQ%3D%3D&utm_source=qr"
												target="_blank"
												rel="noopener noreferrer"
												className="w-11 h-11 md:w-8 md:h-8 bg-gradient-to-br from-[#833AB4] via-[#E1306C] to-[#FD1D1D] rounded-full flex items-center justify-center text-white hover:opacity-90 transition-all shadow-md hover:shadow-xl hover:scale-110 active:scale-95"
												aria-label="Follow us on Instagram"
											>
												<img src="/icons/instagram.svg" alt="Instagram" className="w-5 h-5 md:w-4 md:h-4 brightness-0 invert" />
											</a>
											<a
												href="https://whatsapp.com/channel/0029VbBE5Rs9WtCChmytKA2j"
												target="_blank"
												rel="noopener noreferrer"
												className="w-11 h-11 md:w-8 md:h-8 bg-[#25D366] rounded-full flex items-center justify-center text-white hover:bg-[#1ebd59] transition-all shadow-md hover:shadow-xl hover:scale-110 active:scale-95"
												aria-label="Join us on WhatsApp"
											>
														<img src="/icons/whatsapp.svg" alt="WhatsApp" className="w-5 h-5 md:w-4 md:h-4 brightness-0 invert" />
											</a>
										<a
											href="https://nextdoor.com/page/mitisha-llc-sacramento-ca?share_platform=10&utm_campaign=1759954771298&share_action_id=0c0128ae-0f0a-4421-a7b5-f9895505f99d"
											target="_blank"
											rel="noopener noreferrer"
											className="w-11 h-11 md:w-8 md:h-8 bg-[#00B246] rounded-full flex items-center justify-center text-white hover:bg-[#009938] transition-all shadow-md hover:shadow-xl hover:scale-110 active:scale-95"
											aria-label="Find us on Nextdoor"
										>
														<img src="/icons/nextdoor.svg" alt="Nextdoor" className="w-5 h-5 md:w-4 md:h-4 brightness-0 invert" />
										</a>
									</div>
								</div>
							</div>
						</div>
					</div>
					<div className="mt-12 pt-8 border-t border-gray-100 text-center text-gray-600 text-sm">
						&copy; 2025 MitiFresh. All rights reserved.
					</div>
				</div>
			</footer>

			{/* Notification Modal */}
			{showModal && (
				<div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
					<div className="bg-white rounded-2xl p-8 max-w-md w-full mx-4 shadow-2xl">
						<div className="text-center">
							{/* Success Modal */}
							{modalType === 'success' && (
								<>
									<div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
										<img src="/icons/check.svg" alt="Check" className="w-8 h-8 brightness-0 saturate-100 hue-rotate-120" />
									</div>
									<h3 className="text-2xl font-bold text-gray-900 mb-4">Welcome to MitiFresh! 🌱</h3>
									<p className="text-gray-600 mb-6">
										{modalMessage}
									</p>
									<div className="bg-green-50 border border-green-200 rounded-lg p-4 mb-6">
										<div className="flex items-center justify-center mb-2">
											<img src="/icons/email.svg" alt="Email" className="w-5 h-5 brightness-0 saturate-100 hue-rotate-120 mr-2" />
											<span className="text-sm font-medium text-green-800">Check Your Email</span>
										</div>
										<p className="text-xs text-green-700">Please check your inbox (and spam folder) for your referral link.</p>
									</div>
									<button
										onClick={() => setShowModal(false)}
										className="w-full bg-green-600 text-white px-6 py-3 rounded-lg font-medium hover:bg-green-700 transition-colors"
									>
										Got it!
									</button>
								</>
							)}

							{/* Already Registered Modal */}
							{modalType === 'already_registered' && (
								<>
									<div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
										<img src="/icons/check.svg" alt="Check" className="w-8 h-8 brightness-0 saturate-100 hue-rotate-240" />
									</div>
									<h3 className="text-2xl font-bold text-gray-900 mb-4">Already Registered! 📧</h3>
									<p className="text-gray-600 mb-6">
										{modalMessage}
									</p>
									<div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
										<div className="flex items-center justify-center mb-2">
											<img src="/icons/email.svg" alt="Email" className="w-5 h-5 brightness-0 saturate-100 hue-rotate-240 mr-2" />
											<span className="text-sm font-medium text-blue-800">Check Your Email</span>
										</div>
										<p className="text-xs text-blue-700">Your referral details should be in your inbox or spam folder.</p>
									</div>
									<button
										onClick={() => setShowModal(false)}
										className="w-full bg-blue-600 text-white px-6 py-3 rounded-lg font-medium hover:bg-blue-700 transition-colors"
									>
										Understood!
									</button>
								</>
							)}

							{/* Error Modal */}
							{modalType === 'error' && (
								<>
									<div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
										<img src="/icons/close.svg" alt="Error" className="w-8 h-8 brightness-0 saturate-100 hue-rotate-0" />
									</div>
									<h3 className="text-2xl font-bold text-gray-900 mb-4">Oops! Something went wrong 😔</h3>
									<p className="text-gray-600 mb-6">
										{modalMessage}
									</p>
									<div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6">
										<div className="flex items-center justify-center mb-2">
											<img src="/icons/close.svg" alt="Error" className="w-5 h-5 brightness-0 saturate-100 hue-rotate-0 mr-2" />
											<span className="text-sm font-medium text-red-800">Please Try Again</span>
										</div>
										<p className="text-xs text-red-700">If the problem persists, please contact our support team.</p>
									</div>
									<div className="flex gap-3">
										<button
											onClick={() => setShowModal(false)}
											className="flex-1 bg-gray-500 text-white px-6 py-3 rounded-lg font-medium hover:bg-gray-600 transition-colors"
										>
											Close
										</button>
										<button
											onClick={() => {
												setShowModal(false);
												// Scroll to form
												document.getElementById('waitlist')?.scrollIntoView({ behavior: 'smooth' });
							}}
											className="flex-1 bg-red-600 text-white px-6 py-3 rounded-lg font-medium hover:bg-red-700 transition-colors"
										>
											Try Again
										</button>
									</div>
								</>
							)}
						</div>
					</div>
				</div>
			)}

			{/* Debug Console */}
			<div className="fixed bottom-4 right-4 z-50">
				{/* Debug Toggle Button */}
				<button
					onClick={() => setShowDebugConsole(!showDebugConsole)}
					className="bg-gray-800 text-white p-3 rounded-full shadow-lg hover:bg-gray-700 transition-colors"
					title="Toggle Debug Console"
				>
					<svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
						<path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
					</svg>
				</button>

				{/* Debug Console Panel */}
				{showDebugConsole && (
					<div className="absolute bottom-16 right-0 w-96 h-80 bg-gray-900 text-white rounded-lg shadow-2xl border border-gray-700 overflow-hidden">
						<div className="bg-gray-800 px-4 py-2 border-b border-gray-700 flex justify-between items-center">
							<h3 className="font-semibold text-sm">Debug Console</h3>
							<div className="flex gap-2">
								<button
									onClick={() => setDebugLogs([])}
									className="text-xs bg-red-600 hover:bg-red-700 px-2 py-1 rounded transition-colors"
								>
									Clear
								</button>
								<button
									onClick={() => setShowDebugConsole(false)}
									className="text-xs bg-gray-600 hover:bg-gray-700 px-2 py-1 rounded transition-colors"
								>
									×
								</button>
							</div>
						</div>
						<div className="h-full overflow-y-auto p-3 font-mono text-xs">
							{debugLogs.length === 0 ? (
								<div className="text-gray-400 text-center mt-8">No debug logs yet...</div>
							) : (
								debugLogs.map((log, index) => (
									<div key={index} className="mb-2 border-l-2 pl-2" style={{
										borderLeftColor: log.type === 'error' ? '#ef4444' : log.type === 'info' ? '#3b82f6' : '#10b981'
									}}>
										<div className="text-gray-400 text-xs">{log.timestamp}</div>
										<div className={`font-semibold ${
											log.type === 'error' ? 'text-red-400' : 
											log.type === 'info' ? 'text-blue-400' : 'text-green-400'
										}`}>
											[{log.type.toUpperCase()}] {log.message}
										</div>
										{log.data && (
											<pre className="text-gray-300 mt-1 whitespace-pre-wrap break-words">
												{JSON.stringify(log.data, null, 2)}
											</pre>
										)}
									</div>
								))
							)}
						</div>
					</div>
				)}
			</div>
		</div>
	);
};

interface FeatureCardProps {
	emoji: string;
	title: string;
	description: string;
	number: number;
}

const FeatureCard: React.FC<FeatureCardProps> = ({ emoji, title, description, number }) => (
	<div className="p-6 rounded-2xl bg-white shadow-xl shadow-green-50">
		<div className="text-4xl mb-4">{emoji}</div>
		<div className="text-xs font-medium text-green-600 mb-2">STEP {number}</div>
		<h3 className="text-lg font-bold">{title}</h3>
		<p>{description}</p>
	</div>
);

interface BenefitCardProps {
	title: string;
	description: string;
}

const BenefitCard: React.FC<BenefitCardProps> = ({ title, description }) => (
	<div className="bg-white p-6 rounded-2xl shadow-lg shadow-green-50 hover:shadow-xl transition-shadow">
		<h3 className="text-lg font-bold mb-3 text-gray-900">{title}</h3>
		<p className="text-gray-600 text-sm">{description}</p>
	</div>
);

interface StatCardProps {
	number: string | number;
	label: string;
}

const StatCard: React.FC<StatCardProps> = ({ number, label }) => (
	<div className="text-center">
		<div className="text-4xl font-bold mb-2">{number}</div>
		<div className="text-gray-400 text-sm">{label}</div>
	</div>
);

export default LandingPage;
