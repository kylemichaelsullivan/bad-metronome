type TitleProps = {
	title?: string;
};

function Title({ title = 'Bad Metronome' }: TitleProps) {
	return (
		<h1 className='Title text-4xl font-bold text-(--c-on-primary) transition duration-300 hover:opacity-85'>
			{title}
		</h1>
	);
}

export default Title;
