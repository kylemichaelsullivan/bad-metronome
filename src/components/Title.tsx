type TitleProps = {
	title?: string;
};

function Title({ title = 'Bad Metronome' }: TitleProps) {
	return (
		<h1 className='Title text-4xl font-bold text-gray-700 transition duration-300 hover:text-(--c-primary-ink) dark:text-gray-200'>
			{title}
		</h1>
	);
}

export default Title;
